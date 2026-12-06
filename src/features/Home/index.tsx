import { useEffect, useRef, useState } from 'react'
import { Map, MapControls, MapRoute, type MapRef, type MapViewport } from '@/components/ui/map'
import { useTheme } from '@/hooks/use-theme'
import SideBarCoffeeList from './SideBarCoffeeList'
import MapViewportComponent from './map-viewport'
import { fetchCafesAround, type CafePoi } from './nearby-cafes'
import { CafeClusterLayer } from './cafe-layer'
import { CafePopup } from './cafe-popup'
import { fetchDrivingRoute, formatRouteSummary } from './route'

const FALLBACK_CENTER: [number, number] = [2.3522, 48.8566]

const Home = () => {
  const { theme, isDark, toggleTheme } = useTheme()
  const mapRef = useRef<MapRef>(null)
  const routeRequest = useRef<AbortController | null>(null)
  const [center, setCenter] = useState<[number, number] | null>(null)
  const [viewport, setViewport] = useState<MapViewport>({
    center: center as [number, number],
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

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCenter([pos.coords.longitude, pos.coords.latitude])
      },
      () => {
        setCenter(FALLBACK_CENTER)
      },
      { enableHighAccuracy: true, timeout: 10_000 }
    )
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

  const selectCafe = (cafe: CafePoi) => {
    routeRequest.current?.abort()
    setSelected(cafe)
    setRoute(null)
    setRouteStatus('idle')
    setRouteSummary(null)
  }

  const requestRoute = async () => {
    if (!center || !selected) return

    routeRequest.current?.abort()
    const controller = new AbortController()
    routeRequest.current = controller
    setRouteStatus('loading')
    setRoute(null)
    setRouteSummary(null)

    try {
      const driving = await fetchDrivingRoute(center, [selected.longitude, selected.latitude], controller.signal)
      setRoute(driving.coordinates)
      setRouteSummary(formatRouteSummary(driving))
      setRouteStatus('ready')

      const longitudes = driving.coordinates.map(([lng]) => lng)
      const latitudes = driving.coordinates.map(([, lat]) => lat)
      mapRef.current?.fitBounds(
        [
          [Math.min(...longitudes), Math.min(...latitudes)],
          [Math.max(...longitudes), Math.max(...latitudes)]
        ],
        { padding: 72, maxZoom: 15, duration: 800 }
      )
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      setRouteStatus('error')
    }
  }

  if (!center) {
    return <div className='bg-background h-screen w-full' />
  }

  return (
    <div className='bg-background flex h-screen w-full flex-col lg:flex-row'>
      <SideBarCoffeeList isDark={isDark} onToggleTheme={toggleTheme} />
      <div className='relative min-h-[420px] flex-1 lg:min-h-0'>
        <Map ref={mapRef} center={center} zoom={14} theme={theme} onViewportChange={setViewport}>
          <MapControls position='top-right' showZoom showCompass showLocate showFullscreen />
          <CafeClusterLayer cafes={cafes} onSelect={selectCafe} />
          {route && route.length > 1 ? <MapRoute coordinates={route} color='#9a3412' width={5} opacity={0.9} /> : null}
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

export default Home
