import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Map,
  MapControls,
  MapMarker,
  MapRoute,
  MarkerContent,
  RouteMarker,
  RouteProgress,
  useMap,
  type MapRef,
  type MapViewport
} from '@/components/ui/map'
import { useTheme } from '@/hooks/use-theme'
import SideBarCoffeeList from './SideBarCoffeeList'
import MapViewportComponent from './map-viewport'
import { fetchCafesAround, type CafePoi } from './nearby-cafes'
import { CafeClusterLayer } from './cafe-layer'
import { CafePopup } from './cafe-popup'
import { fetchDrivingRoute, formatRouteSummary, progressAlongRoute } from './route'

const FALLBACK_CENTER: [number, number] = [2.3522, 48.8566]
const GPS_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  maximumAge: 30_000,
  timeout: 15_000
}

function YouAreHere() {
  return (
    <MarkerContent>
      <div
        title='Vị trí của bạn'
        className='border-background size-3.5 rounded-full border-2 bg-sky-500 shadow-[0_0_0_6px_rgba(14,165,233,0.28)]'
      />
    </MarkerContent>
  )
}

function StopFollowOnDrag({ onDrag }: { onDrag: () => void }) {
  const { map } = useMap()
  const onDragRef = useRef(onDrag)
  onDragRef.current = onDrag

  useEffect(() => {
    if (!map) return
    const stop = () => onDragRef.current()
    map.on('dragstart', stop)
    return () => {
      map.off('dragstart', stop)
    }
  }, [map])

  return null
}

const Home = () => {
  const { theme, isDark, toggleTheme } = useTheme()
  const mapRef = useRef<MapRef>(null)
  const routeRequest = useRef<AbortController | null>(null)
  const userPanned = useRef(false)
  const bestAccuracy = useRef(Number.POSITIVE_INFINITY)
  const [center, setCenter] = useState<[number, number] | null>(null)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)
  const [viewport, setViewport] = useState<MapViewport>({
    center: FALLBACK_CENTER,
    zoom: 14,
    bearing: 0,
    pitch: 0
  })
  const [cafes, setCafes] = useState<CafePoi[]>([])
  const [selected, setSelected] = useState<CafePoi | null>(null)
  const [route, setRoute] = useState<[number, number][] | null>(null)
  const [routeStatus, setRouteStatus] = useState<'idle' | 'loading' | 'error' | 'ready'>('idle')
  const [routeSummary, setRouteSummary] = useState<string | null>(null)

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setCenter(FALLBACK_CENTER)
      return
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const accuracy = position.coords.accuracy
        if (Number.isFinite(accuracy) && accuracy > bestAccuracy.current && accuracy > 50) return
        if (Number.isFinite(accuracy)) bestAccuracy.current = Math.min(bestAccuracy.current, accuracy)

        const next: [number, number] = [position.coords.longitude, position.coords.latitude]
        setUserLocation(next)
        setCenter((current) => {
          if (current && (userPanned.current || !movedFar(current, next))) return current
          return next
        })
      },
      () => {
        setCenter((current) => current ?? FALLBACK_CENTER)
      },
      GPS_OPTIONS
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  useEffect(() => {
    if (!center) return

    const controller = new AbortController()

    fetchCafesAround(center, controller.signal)
      .then(setCafes)
      .catch(() => {
        if (controller.signal.aborted) return
        setCafes([])
      })

    return () => controller.abort()
  }, [center])

  const routeProgress = useMemo(() => {
    if (!route || !userLocation) return 0
    return progressAlongRoute(route, userLocation)
  }, [route, userLocation])

  const selectCafe = (cafe: CafePoi) => {
    routeRequest.current?.abort()
    setSelected(cafe)
    setRoute(null)
    setRouteStatus('idle')
    setRouteSummary(null)
  }

  const requestRoute = async () => {
    if (!selected) return

    routeRequest.current?.abort()
    const controller = new AbortController()
    routeRequest.current = controller
    setRouteStatus('loading')
    setRoute(null)
    setRouteSummary(null)

    try {
      const origin = userLocation ?? (await readCurrentPosition()).coordinates
      if (controller.signal.aborted) return
      setUserLocation(origin)

      const driving = await fetchDrivingRoute(
        origin,
        [selected.longitude, selected.latitude],
        controller.signal
      )
      if (controller.signal.aborted) return

      setRoute(driving.coordinates)
      setRouteSummary(formatRouteSummary(driving))
      setRouteStatus('ready')
      fitRoute(mapRef.current, driving.coordinates)
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      setRouteStatus('error')
    }
  }

  if (!center) {
    return <div className='bg-background h-screen w-full' />
  }

  const trackingRoute = Boolean(route && route.length > 1)

  return (
    <div className='bg-background relative flex h-dvh w-full flex-col lg:flex-row'>
      <SideBarCoffeeList isDark={isDark} onToggleTheme={toggleTheme} />
      <div className='relative min-h-0 flex-1'>
        <Map ref={mapRef} center={center} zoom={14} theme={theme} onViewportChange={setViewport}>
          <StopFollowOnDrag
            onDrag={() => {
              userPanned.current = true
            }}
          />
          <MapControls
            position='top-right'
            showZoom
            showCompass
            showLocate
            showFullscreen
            className='max-lg:top-36'
            lastKnownLocation={
              userLocation
                ? { longitude: userLocation[0], latitude: userLocation[1] }
                : null
            }
            onLocate={({ longitude, latitude }) => {
              userPanned.current = false
              const next: [number, number] = [longitude, latitude]
              setUserLocation(next)
              setCenter(next)
            }}
          />
          <CafeClusterLayer cafes={cafes} onSelect={selectCafe} />
          {userLocation && !trackingRoute ? (
            <MapMarker longitude={userLocation[0]} latitude={userLocation[1]}>
              <YouAreHere />
            </MapMarker>
          ) : null}
          {trackingRoute && route ? (
            <>
              <MapRoute coordinates={route} color='#ffffff' width={10} opacity={1} interactive={false} />
              <MapRoute
                coordinates={route}
                progress={routeProgress}
                color='#1d4ed8'
                width={6}
                opacity={1}
                interactive={false}
              >
                <RouteProgress color='#0284c7' width={6} />
                <RouteMarker at='progress'>
                  <YouAreHere />
                </RouteMarker>
              </MapRoute>
            </>
          ) : null}
          {selected ? (
            <CafePopup
              cafe={selected}
              routeStatus={routeStatus}
              routeSummary={routeSummary}
              onClose={() => setSelected(null)}
              onDirections={requestRoute}
            />
          ) : null}
        </Map>
        <MapViewportComponent viewport={viewport} />
      </div>
    </div>
  )
}

function readCurrentPosition(): Promise<{ coordinates: [number, number]; accuracy: number }> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          coordinates: [position.coords.longitude, position.coords.latitude],
          accuracy: position.coords.accuracy
        })
      },
      reject,
      GPS_OPTIONS
    )
  })
}

function fitRoute(map: MapRef | null, coordinates: [number, number][]) {
  if (!map || coordinates.length < 2) return
  const longitudes = coordinates.map(([lng]) => lng)
  const latitudes = coordinates.map(([, lat]) => lat)
  map.fitBounds(
    [
      [Math.min(...longitudes), Math.min(...latitudes)],
      [Math.max(...longitudes), Math.max(...latitudes)]
    ],
    { padding: 80, maxZoom: 15, duration: 800 }
  )
}

function movedFar(from: [number, number], to: [number, number]) {
  const scale = Math.cos((((from[1] + to[1]) / 2) * Math.PI) / 180)
  return Math.hypot((to[0] - from[0]) * scale, to[1] - from[1]) > 0.002
}

export default Home
