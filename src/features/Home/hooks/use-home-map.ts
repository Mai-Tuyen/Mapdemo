import { useEffect, useMemo, useRef, useState } from 'react'
import type { MapRef, MapViewport } from '@/components/ui/map'
import { readCurrentPosition } from '@/lib/location'
import type { LngLat } from '@/shared/type'
import { FALLBACK_CENTER, formatRouteSummary, progressAlongRoute } from '../services/api'
import { useDrivingRouteMutation } from '../services/mutation'
import { useNearbyCafesQuery } from '../services/query'
import type { CafePoi, RouteStatus } from '../services/type'
import { useUserLocation } from './use-user-location'

const INITIAL_VIEWPORT: MapViewport = {
  center: FALLBACK_CENTER,
  zoom: 14,
  bearing: 0,
  pitch: 0
}

function isAbortError(error: unknown) {
  return error instanceof Error && error.name === 'AbortError'
}

function fitRoute(map: MapRef | null, coordinates: LngLat[]) {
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

export function useHomeMap() {
  const [route, setRoute] = useState<LngLat[] | null>(null)
  const trackingRoute = Boolean(route && route.length > 1)
  const location = useUserLocation(trackingRoute)
  const mapRef = useRef<MapRef>(null)
  const routeRequest = useRef<AbortController | null>(null)
  const [viewport, setViewport] = useState<MapViewport>(INITIAL_VIEWPORT)
  const [selected, setSelected] = useState<CafePoi | null>(null)
  const [routeStatus, setRouteStatus] = useState<RouteStatus>('idle')
  const [routeSummary, setRouteSummary] = useState<string | null>(null)
  const cafesQuery = useNearbyCafesQuery(location.center)
  const { mutateAsync: requestDrivingRoute } = useDrivingRouteMutation()

  const cafes = cafesQuery.isError ? [] : (cafesQuery.data ?? [])

  useEffect(() => {
    return () => routeRequest.current?.abort()
  }, [])

  const routeProgress = useMemo(() => {
    if (!route || !location.userLocation) return 0
    return progressAlongRoute(route, location.userLocation)
  }, [route, location.userLocation])

  const selectCafe = (cafe: CafePoi) => {
    routeRequest.current?.abort()
    setSelected(cafe)
    setRoute(null)
    setRouteStatus('idle')
    setRouteSummary(null)
  }

  const closePopup = () => {
    setSelected(null)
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
      const origin = location.userLocation ?? (await readCurrentPosition()).coordinates
      if (controller.signal.aborted) return
      location.setUserLocation(origin)

      const driving = await requestDrivingRoute({
        from: origin,
        to: [selected.longitude, selected.latitude],
        signal: controller.signal
      })
      if (controller.signal.aborted) return

      setRoute(driving.coordinates)
      setRouteSummary(formatRouteSummary(driving))
      setRouteStatus('ready')
      fitRoute(mapRef.current, driving.coordinates)
    } catch (error) {
      if (isAbortError(error) || controller.signal.aborted) return
      setRouteStatus('error')
    }
  }

  const onLocate = (longitude: number, latitude: number) => {
    location.followLocation([longitude, latitude])
  }

  return {
    mapRef,
    center: location.center,
    userLocation: location.userLocation,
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
    stopFollowing: location.stopFollowing,
    onLocate
  }
}

export type HomeMapState = ReturnType<typeof useHomeMap>
