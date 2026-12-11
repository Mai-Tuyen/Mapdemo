import { useCallback, useEffect, useRef, useState } from 'react'
import { readLastCenter, rememberCenter, watchLocation } from '@/lib/location'
import type { LngLat } from '@/shared/type'
import { FALLBACK_CENTER, movedFar } from '../services/api'

export function useUserLocation(isRouteActive: boolean) {
  const userPanned = useRef(false)
  const routeActive = useRef(isRouteActive)
  const bestAccuracy = useRef(Number.POSITIVE_INFINITY)
  const [center, setCenter] = useState<LngLat | null>(readLastCenter)
  const [userLocation, setUserLocation] = useState<LngLat | null>(null)

  useEffect(() => {
    routeActive.current = isRouteActive
  }, [isRouteActive])

  useEffect(() => {
    return watchLocation(
      ({ coordinates, accuracy }) => {
        if (Number.isFinite(accuracy) && accuracy > bestAccuracy.current && accuracy > 50) return
        if (Number.isFinite(accuracy)) bestAccuracy.current = Math.min(bestAccuracy.current, accuracy)

        rememberCenter(coordinates)
        setUserLocation(coordinates)
        setCenter((current) => {
          if (current && (userPanned.current || routeActive.current || !movedFar(current, coordinates))) {
            return current
          }
          return coordinates
        })
      },
      () => {
        setCenter((current) => current ?? FALLBACK_CENTER)
      }
    )
  }, [])

  useEffect(() => {
    if (center) return
    const id = window.setTimeout(() => {
      setCenter((current) => current ?? FALLBACK_CENTER)
    }, 4_000)
    return () => window.clearTimeout(id)
  }, [center])

  const stopFollowing = useCallback(() => {
    userPanned.current = true
  }, [])

  const followLocation = useCallback((coordinates: LngLat) => {
    userPanned.current = false
    setUserLocation(coordinates)
    setCenter(coordinates)
  }, [])

  return {
    center,
    userLocation,
    setUserLocation,
    stopFollowing,
    followLocation
  }
}
