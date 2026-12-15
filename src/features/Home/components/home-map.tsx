import { useState } from 'react'
import { Map, MapControls, MapMarker, MapRoute, RouteMarker, RouteProgress } from '@/components/ui/map'
import type { ColorTheme } from '@/shared/type'
import type { HomeMapState } from '../hooks/use-home-map'
import type { BasemapMode } from '../services/type'
import { BasemapToggle, SATELLITE_STYLES } from './basemap-toggle'
import { CafeClusterLayer } from './cafe-cluster-layer'
import { CafePopup } from './cafe-popup'
import { MapViewportReadout } from './map-viewport'
import { RecenterMap } from './recenter-map'
import { StopFollowOnDrag } from './stop-follow-on-drag'
import { YouAreHere } from './you-are-here'

type HomeMapProps = {
  theme: ColorTheme
  state: HomeMapState
}

export function HomeMap({ theme, state }: HomeMapProps) {
  const {
    mapRef,
    center,
    userLocation,
    viewport,
    setViewport,
    cafes,
    selected,
    route,
    routeProgress,
    routeStatus,
    routeSummary,
    trackingRoute,
    selectCafe,
    closePopup,
    requestRoute,
    stopFollowing,
    onLocate
  } = state
  const [basemap, setBasemap] = useState<BasemapMode>('map')

  return (
    <div className='pointer-events-auto relative min-h-0 flex-1'>
      {center ? (
        <>
          <Map
            ref={mapRef}
            center={center}
            zoom={14}
            theme={theme}
            styles={basemap === 'satellite' ? SATELLITE_STYLES : undefined}
            onViewportChange={setViewport}
          >
            <RecenterMap target={center} />
            <StopFollowOnDrag onDrag={stopFollowing} />
            <MapControls
              position='top-right'
              showZoom
              showCompass
              showLocate
              showFullscreen
              className='top-15 max-lg:top-45'
              lastKnownLocation={userLocation ? { longitude: userLocation[0], latitude: userLocation[1] } : null}
              onLocate={({ longitude, latitude }) => {
                onLocate(longitude, latitude)
              }}
            />
            <BasemapToggle value={basemap} onChange={setBasemap} />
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
                onClose={closePopup}
                onDirections={requestRoute}
              />
            ) : null}
          </Map>
          <MapViewportReadout viewport={viewport} />
        </>
      ) : (
        <div className='bg-background h-full w-full' />
      )}
    </div>
  )
}
