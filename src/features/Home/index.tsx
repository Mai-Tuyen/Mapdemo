import { useEffect, useState } from 'react'
import { Map, MapControls, type MapViewport } from '@/components/ui/map'
import { useTheme } from '@/hooks/use-theme'
import SideBarCoffeeList from './SideBarCoffeeList'
import MapViewportComponent from './map-viewport'

const FALLBACK_CENTER: [number, number] = [2.3522, 48.8566]

const Home = () => {
  const { theme, isDark, toggleTheme } = useTheme()
  const [center, setCenter] = useState<[number, number] | null>(null)
  const [viewport, setViewport] = useState<MapViewport>({
    center: center as [number, number],
    zoom: 14,
    bearing: 0,
    pitch: 0
  })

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

  if (!center) {
    return <div className='bg-background h-screen w-full' />
  }

  return (
    <div className='bg-background flex h-screen w-full flex-col lg:flex-row'>
      <SideBarCoffeeList isDark={isDark} onToggleTheme={toggleTheme} />
      <div className='relative min-h-[420px] flex-1 lg:min-h-0'>
        <Map center={center} zoom={14} theme={theme} onViewportChange={setViewport}>
          <MapControls position='top-right' showZoom showCompass showLocate showFullscreen />
        </Map>
        <MapViewportComponent viewport={viewport} />
      </div>
    </div>
  )
}

export default Home
