import type { FlightPlan, FlightSample, FlightTelemetry, FlightWaypoint } from './type'
import { DEFAULT_PLAYBACK_SPEED } from './type'

/** Lifts the drawn path off the globe. Labels and the sidebar keep true meters. */
export const DISPLAY_ALTITUDE_SCALE = 24

const STEP_METERS = 20_000
const DURATION_SECONDS = 8 * 60
const EARTH_RADIUS_METERS = 6_371_000

type FlightWaypointSeed = Omit<FlightWaypoint, 'secondsFromStart'>

const WAYPOINTS: FlightWaypointSeed[] = [
  { id: 'han', code: 'HAN', name: 'Nội Bài', longitude: 105.8067, latitude: 21.2212, altitudeMeters: 12 },
  { id: 'hbi', code: 'HBI', name: 'Hòa Bình', longitude: 105.338, latitude: 20.814, altitudeMeters: 2800 },
  { id: 'thh', code: 'THH', name: 'Thanh Hóa', longitude: 105.785, latitude: 19.807, altitudeMeters: 6400 },
  { id: 'vii', code: 'VII', name: 'Vinh', longitude: 105.671, latitude: 18.679, altitudeMeters: 9800 },
  { id: 'vdh', code: 'VDH', name: 'Đồng Hới', longitude: 106.591, latitude: 17.515, altitudeMeters: 10670 },
  { id: 'hue', code: 'HUI', name: 'Huế', longitude: 107.703, latitude: 16.4, altitudeMeters: 10670 },
  { id: 'dad', code: 'DAD', name: 'Đà Nẵng', longitude: 108.199, latitude: 16.044, altitudeMeters: 10670 },
  { id: 'qng', code: 'QNG', name: 'Quảng Ngãi', longitude: 108.776, latitude: 15.12, altitudeMeters: 10670 },
  { id: 'uih', code: 'UIH', name: 'Quy Nhơn', longitude: 109.226, latitude: 13.955, altitudeMeters: 10670 },
  { id: 'tbb', code: 'TBB', name: 'Tuy Hòa', longitude: 109.289, latitude: 13.049, altitudeMeters: 9200 },
  { id: 'cxr', code: 'CXR', name: 'Nha Trang', longitude: 109.196, latitude: 12.227, altitudeMeters: 6100 },
  { id: 'phh', code: 'PHH', name: 'Phan Thiết', longitude: 108.07, latitude: 10.935, altitudeMeters: 2800 },
  { id: 'sgn', code: 'SGN', name: 'Tân Sơn Nhất', longitude: 106.652, latitude: 10.819, altitudeMeters: 10 }
]

export function displayAltitude(meters: number) {
  return meters * DISPLAY_ALTITUDE_SCALE
}

export function formatAltitude(meters: number) {
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(meters))} m`
}

export function formatDistance(meters: number) {
  return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(meters / 1000)} km`
}

export function formatElapsed(seconds: number) {
  const total = Math.max(0, Math.floor(seconds))
  const minutes = Math.floor(total / 60)
  const remain = total % 60
  return `${minutes}:${remain.toString().padStart(2, '0')}`
}

export function telemetryAt(plan: FlightPlan, elapsedSeconds: number): Omit<FlightTelemetry, 'playing' | 'speed'> {
  const elapsed = Math.min(plan.durationSeconds, Math.max(0, elapsedSeconds))
  const samples = plan.samples
  let lower = 0
  let upper = samples.length - 1
  while (lower < upper) {
    const mid = Math.ceil((lower + upper) / 2)
    if (samples[mid].secondsFromStart <= elapsed) lower = mid
    else upper = mid - 1
  }

  const current = samples[lower]
  const next = samples[Math.min(samples.length - 1, lower + 1)]
  const span = next.secondsFromStart - current.secondsFromStart
  const fraction = span <= 0 ? 0 : (elapsed - current.secondsFromStart) / span
  let activeWaypointId = plan.waypoints[0].id
  for (const waypoint of plan.waypoints) {
    if (waypoint.secondsFromStart <= elapsed + 0.05) activeWaypointId = waypoint.id
  }

  return {
    altitudeMeters: lerp(current.altitudeMeters, next.altitudeMeters, fraction),
    longitude: lerp(current.longitude, next.longitude, fraction),
    latitude: lerp(current.latitude, next.latitude, fraction),
    progress: plan.durationSeconds === 0 ? 0 : elapsed / plan.durationSeconds,
    elapsedSeconds: elapsed,
    activeWaypointId
  }
}

export function fetchFlightPlan(): Promise<FlightPlan> {
  return Promise.resolve(FLIGHT_PLAN)
}

export function initialTelemetry(plan: FlightPlan): FlightTelemetry {
  return {
    ...telemetryAt(plan, 0),
    playing: true,
    speed: DEFAULT_PLAYBACK_SPEED
  }
}

export const FLIGHT_PLAN: FlightPlan = buildFlightPlan()

function buildFlightPlan(): FlightPlan {
  const { samples, waypoints, distanceMeters } = buildSamples(WAYPOINTS)
  return {
    id: 'vn216',
    callsign: 'VN216',
    title: 'Nội Bài → Tân Sơn Nhất',
    originCode: 'HAN',
    destinationCode: 'SGN',
    originName: 'Nội Bài',
    destinationName: 'Tân Sơn Nhất',
    durationSeconds: DURATION_SECONDS,
    distanceMeters,
    altitudeScale: DISPLAY_ALTITUDE_SCALE,
    waypoints,
    samples
  }
}

function buildSamples(seeds: FlightWaypointSeed[]) {
  const drafts: Array<FlightSample & { traveledMeters: number }> = []
  let traveledMeters = 0

  for (let segment = 0; segment < seeds.length - 1; segment += 1) {
    const start = seeds[segment]
    const end = seeds[segment + 1]
    const segmentLength = distanceBetween(start, end)
    const steps = Math.max(1, Math.round(segmentLength / STEP_METERS))

    for (let step = segment === 0 ? 0 : 1; step <= steps; step += 1) {
      const fraction = step / steps
      const eased = fraction * fraction * (3 - 2 * fraction)
      if (!(segment === 0 && step === 0)) traveledMeters += segmentLength / steps
      drafts.push({
        longitude: lerp(start.longitude, end.longitude, fraction),
        latitude: lerp(start.latitude, end.latitude, fraction),
        altitudeMeters: lerp(start.altitudeMeters, end.altitudeMeters, eased),
        secondsFromStart: 0,
        waypointId: step === 0 ? start.id : step === steps ? end.id : undefined,
        traveledMeters
      })
    }
  }

  const total = drafts.at(-1)?.traveledMeters ?? 0
  const samples = drafts.map(({ traveledMeters: traveled, ...draft }) => ({
    ...draft,
    secondsFromStart: total === 0 ? 0 : (traveled / total) * DURATION_SECONDS
  }))

  const waypoints = seeds.map((seed) => {
    const sample = samples.find((item) => item.waypointId === seed.id)
    return { ...seed, secondsFromStart: sample?.secondsFromStart ?? 0 }
  })

  return { samples, waypoints, distanceMeters: total }
}

function distanceBetween(start: FlightWaypointSeed, end: FlightWaypointSeed) {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180
  const latitudeDelta = toRadians(end.latitude - start.latitude)
  const longitudeDelta = toRadians(end.longitude - start.longitude)
  const startLat = toRadians(start.latitude)
  const endLat = toRadians(end.latitude)
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 + Math.cos(startLat) * Math.cos(endLat) * Math.sin(longitudeDelta / 2) ** 2
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(haversine)))
}

function lerp(start: number, end: number, fraction: number) {
  return start + (end - start) * fraction
}
