import {
  ArcType,
  CallbackProperty,
  Cartesian2,
  Cartesian3,
  Cartographic,
  ClockRange,
  Color,
  EllipsoidTerrainProvider,
  ExtrapolationType,
  HeadingPitchRange,
  HorizontalOrigin,
  ImageryLayer,
  JulianDate,
  LabelStyle,
  LagrangePolynomialApproximation,
  NearFarScalar,
  PathGraphics,
  PolylineDashMaterialProperty,
  PolylineGlowMaterialProperty,
  PolylineGraphics,
  SampledPositionProperty,
  UrlTemplateImageryProvider,
  VelocityOrientationProperty,
  VerticalOrigin,
  Viewer,
  Math as CesiumMath
} from 'cesium'
import type { Entity } from 'cesium'
import 'cesium/Build/Cesium/Widgets/widgets.css'
import { displayAltitude, formatAltitude, telemetryAt } from '../services/api'
import type { FlightPlan, FlightWaypoint } from '../services/type'
import { DEFAULT_PLAYBACK_SPEED } from '../services/type'

const PLANE_ICON = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <path fill="#ffb959" stroke="#201a17" stroke-width="2" d="M32 3l6 22 20 8v6l-20-4-2 18h-4l-2-18-20 4v-6l20-8z"/>
  </svg>`
)}`

const ROUTE_COLOR = Color.fromCssColorString('#e0f2fe')
const FLOWN_COLOR = Color.fromCssColorString('#ffb959')
const LABEL_BACKGROUND = Color.fromCssColorString('#120d0a').withAlpha(0.78)

export type FlightFrame = {
  elapsedSeconds: number
  playing: boolean
  speed: number
}

export type FlightSceneHandle = {
  seekSeconds: (seconds: number) => FlightFrame
  togglePlaying: () => FlightFrame
  setSpeed: (speed: number) => FlightFrame
  setFollow: (follow: boolean) => void
  focusWaypoint: (waypointId: string, fly: boolean) => FlightFrame
  playFromStart: () => FlightFrame
  showOverview: () => void
  destroy: () => void
}

export function mountFlightScene(
  container: HTMLElement,
  plan: FlightPlan,
  onFrame: (frame: FlightFrame) => void
): FlightSceneHandle {
  const start = JulianDate.fromIso8601('2026-06-15T06:00:00Z')
  const stop = JulianDate.addSeconds(start, plan.durationSeconds, new JulianDate())
  const position = createPosition(plan, start)

  const viewer = new Viewer(container, {
    animation: true,
    timeline: true,
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    navigationHelpButton: true,
    navigationInstructionsInitiallyVisible: false,
    sceneModePicker: true,
    fullscreenButton: true,
    infoBox: true,
    selectionIndicator: true,
    shouldAnimate: true,
    terrainProvider: new EllipsoidTerrainProvider(),
    baseLayer: new ImageryLayer(
      new UrlTemplateImageryProvider({
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        maximumLevel: 19,
        credit: 'Esri, Maxar, Earthstar Geographics, and the GIS User Community'
      })
    )
  })

  viewer.clock.startTime = start.clone()
  viewer.clock.stopTime = stop.clone()
  viewer.clock.currentTime = start.clone()
  viewer.clock.clockRange = ClockRange.LOOP_STOP
  viewer.clock.multiplier = DEFAULT_PLAYBACK_SPEED
  viewer.clock.shouldAnimate = true
  viewer.timeline.zoomTo(start, stop)
  viewer.scene.globe.depthTestAgainstTerrain = true

  const routeEntity = viewer.entities.add({
    name: `${plan.callsign} · quỹ đạo kế hoạch`,
    description: 'PolylineGraphics nối các điểm mẫu, không bám mặt đất, để thấy độ cao 3D.',
    polyline: new PolylineGraphics({
      positions: plan.samples.map((sample) =>
        Cartesian3.fromDegrees(sample.longitude, sample.latitude, displayAltitude(sample.altitudeMeters))
      ),
      width: 2,
      arcType: ArcType.NONE,
      material: new PolylineDashMaterialProperty({
        color: ROUTE_COLOR,
        dashLength: 16
      })
    })
  })

  const waypointEntities = new Map<string, Entity>()
  plan.waypoints.forEach((waypoint, index) => {
    waypointEntities.set(waypoint.id, addWaypoint(viewer, plan, waypoint, index, start))
  })

  const aircraft = viewer.entities.add({
    name: plan.callsign,
    position,
    orientation: new VelocityOrientationProperty(position),
    description: `${plan.callsign} · ${plan.originName} → ${plan.destinationName}`,
    viewFrom: new Cartesian3(-22000, 0, 12000),
    point: {
      pixelSize: 8,
      color: FLOWN_COLOR,
      outlineColor: Color.WHITE,
      outlineWidth: 2,
      disableDepthTestDistance: Number.POSITIVE_INFINITY
    },
    billboard: {
      image: PLANE_ICON,
      width: 64,
      height: 64,
      rotation: new CallbackProperty((time) => (time ? headingRadians(position, time) : 0), false),
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
      verticalOrigin: VerticalOrigin.CENTER
    },
    label: {
      text: new CallbackProperty((time) => aircraftLabel(plan, start, time), false),
      font: '600 13px Recursive, sans-serif',
      fillColor: Color.WHITE,
      showBackground: true,
      backgroundColor: LABEL_BACKGROUND,
      backgroundPadding: new Cartesian2(7, 4),
      style: LabelStyle.FILL,
      verticalOrigin: VerticalOrigin.BOTTOM,
      pixelOffset: new Cartesian2(0, -28),
      disableDepthTestDistance: Number.POSITIVE_INFINITY
    },
    path: new PathGraphics({
      width: 5,
      resolution: 1,
      leadTime: 0,
      trailTime: plan.durationSeconds,
      material: new PolylineGlowMaterialProperty({
        glowPower: 0.18,
        color: FLOWN_COLOR
      })
    })
  })

  viewer.entities.add({
    name: 'Độ cao hiện tại',
    polyline: new PolylineGraphics({
      positions: new CallbackProperty((time) => altitudeDrop(position, time), false),
      width: 2,
      arcType: ArcType.NONE,
      material: FLOWN_COLOR.withAlpha(0.9)
    })
  })

  const readFrame = (): FlightFrame => ({
    elapsedSeconds: Math.max(0, JulianDate.secondsDifference(viewer.clock.currentTime, start)),
    playing: viewer.clock.shouldAnimate,
    speed: viewer.clock.multiplier
  })

  let lastPublish = 0
  const removeTick = viewer.clock.onTick.addEventListener(() => {
    const now = performance.now()
    if (now - lastPublish < 150) return
    lastPublish = now
    onFrame(readFrame())
  })

  const resizeObserver = new ResizeObserver(() => {
    if (!viewer.isDestroyed()) viewer.resize()
  })
  resizeObserver.observe(container)

  const showOverview = () => {
    viewer.trackedEntity = undefined
    viewer.camera.cancelFlight()
    void viewer
      .flyTo(routeEntity, {
        duration: 1.4,
        offset: new HeadingPitchRange(CesiumMath.toRadians(28), CesiumMath.toRadians(-32), 1_450_000)
      })
      .catch(() => undefined)
  }

  showOverview()
  onFrame(readFrame())

  let destroyed = false
  return {
    seekSeconds(seconds) {
      viewer.clock.currentTime = JulianDate.addSeconds(
        start,
        Math.min(plan.durationSeconds, Math.max(0, seconds)),
        new JulianDate()
      )
      const frame = readFrame()
      onFrame(frame)
      return frame
    },
    togglePlaying() {
      viewer.clock.shouldAnimate = !viewer.clock.shouldAnimate
      const frame = readFrame()
      onFrame(frame)
      return frame
    },
    setSpeed(speed) {
      viewer.clock.multiplier = speed
      const frame = readFrame()
      onFrame(frame)
      return frame
    },
    setFollow(follow) {
      viewer.camera.cancelFlight()
      viewer.trackedEntity = follow ? aircraft : undefined
    },
    focusWaypoint(waypointId, fly) {
      const waypoint = plan.waypoints.find((item) => item.id === waypointId)
      if (!waypoint) return readFrame()
      viewer.clock.currentTime = JulianDate.addSeconds(start, waypoint.secondsFromStart, new JulianDate())
      const entity = waypointEntities.get(waypointId)
      if (entity) viewer.selectedEntity = entity
      if (fly && entity) {
        viewer.camera.cancelFlight()
        const range = Math.max(90_000, displayAltitude(waypoint.altitudeMeters) * 2.4)
        void viewer
          .flyTo(entity, {
            duration: 0.9,
            offset: new HeadingPitchRange(CesiumMath.toRadians(35), CesiumMath.toRadians(-28), range)
          })
          .catch(() => undefined)
      }
      const frame = readFrame()
      onFrame(frame)
      return frame
    },
    playFromStart() {
      viewer.clock.currentTime = start.clone()
      viewer.clock.shouldAnimate = true
      const frame = readFrame()
      onFrame(frame)
      return frame
    },
    showOverview,
    destroy() {
      if (destroyed) return
      destroyed = true
      removeTick()
      resizeObserver.disconnect()
      if (!viewer.isDestroyed()) viewer.destroy()
    }
  }
}

function createPosition(plan: FlightPlan, start: JulianDate) {
  const position = new SampledPositionProperty()
  position.setInterpolationOptions({
    interpolationDegree: 1,
    interpolationAlgorithm: LagrangePolynomialApproximation
  })
  position.forwardExtrapolationType = ExtrapolationType.HOLD
  position.backwardExtrapolationType = ExtrapolationType.HOLD

  for (const sample of plan.samples) {
    const time = JulianDate.addSeconds(start, sample.secondsFromStart, new JulianDate())
    position.addSample(
      time,
      Cartesian3.fromDegrees(sample.longitude, sample.latitude, displayAltitude(sample.altitudeMeters))
    )
  }

  return position
}

function addWaypoint(viewer: Viewer, plan: FlightPlan, waypoint: FlightWaypoint, index: number, start: JulianDate) {
  const altitude = displayAltitude(waypoint.altitudeMeters)
  const placeOnRight = index % 2 === 0
  const isActive = (time: JulianDate | undefined) =>
    Boolean(time) &&
    telemetryAt(plan, JulianDate.secondsDifference(time as JulianDate, start)).activeWaypointId === waypoint.id
  return viewer.entities.add({
    id: waypoint.id,
    name: `${waypoint.code} · ${waypoint.name}`,
    description: `${waypoint.name} (${waypoint.code})<br/>Độ cao: ${formatAltitude(waypoint.altitudeMeters)}`,
    position: Cartesian3.fromDegrees(waypoint.longitude, waypoint.latitude, altitude),
    point: {
      pixelSize: new CallbackProperty((time) => (isActive(time) ? 13 : 8), false),
      color: new CallbackProperty((time) => (isActive(time) ? FLOWN_COLOR : Color.WHITE), false),
      outlineColor: Color.BLACK,
      outlineWidth: 2,
      disableDepthTestDistance: Number.POSITIVE_INFINITY
    },
    label: {
      text: `${waypoint.code}  ${formatAltitude(waypoint.altitudeMeters)}`,
      font: '600 13px Recursive, sans-serif',
      fillColor: Color.WHITE,
      showBackground: true,
      backgroundColor: LABEL_BACKGROUND,
      backgroundPadding: new Cartesian2(6, 4),
      style: LabelStyle.FILL,
      verticalOrigin: VerticalOrigin.CENTER,
      horizontalOrigin: placeOnRight ? HorizontalOrigin.LEFT : HorizontalOrigin.RIGHT,
      pixelOffset: new Cartesian2(placeOnRight ? 14 : -14, (index % 3) * 16 - 16),
      scaleByDistance: new NearFarScalar(40_000, 1.05, 1_800_000, 0.42),
      disableDepthTestDistance: Number.POSITIVE_INFINITY
    },
    polyline: new PolylineGraphics({
      positions: [
        Cartesian3.fromDegrees(waypoint.longitude, waypoint.latitude, 0),
        Cartesian3.fromDegrees(waypoint.longitude, waypoint.latitude, altitude)
      ],
      width: 1.5,
      arcType: ArcType.NONE,
      material: Color.WHITE.withAlpha(0.75)
    })
  })
}

function aircraftLabel(plan: FlightPlan, start: JulianDate, time: JulianDate | undefined) {
  if (!time) return plan.callsign
  const sample = telemetryAt(plan, JulianDate.secondsDifference(time, start))
  return `${plan.callsign}\n${formatAltitude(sample.altitudeMeters)}`
}

function altitudeDrop(position: SampledPositionProperty, time: JulianDate | undefined) {
  if (!time) return []
  const current = position.getValue(time)
  if (!current) return []
  const cartographic = Cartographic.fromCartesian(current)
  return [Cartesian3.fromRadians(cartographic.longitude, cartographic.latitude, 0), current]
}

let lastHeading = 0

function headingRadians(position: SampledPositionProperty, time: JulianDate) {
  const current = position.getValue(time)
  const ahead = position.getValue(JulianDate.addSeconds(time, 12, new JulianDate()))
  if (!current || !ahead) return lastHeading
  const from = Cartographic.fromCartesian(current)
  const to = Cartographic.fromCartesian(ahead)
  const latitude = (from.latitude + to.latitude) / 2
  const east = (to.longitude - from.longitude) * Math.cos(latitude)
  const north = to.latitude - from.latitude
  if (east * east + north * north < 1e-14) return lastHeading
  lastHeading = -Math.atan2(east, north)
  return lastHeading
}
