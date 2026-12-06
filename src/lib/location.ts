import { Capacitor } from '@capacitor/core'
import { Geolocation, type Position } from '@capacitor/geolocation'

export type LngLat = [number, number]

const GPS_OPTIONS = {
  enableHighAccuracy: true,
  maximumAge: 30_000,
  timeout: 15_000
} as const

export async function ensureLocationPermission(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return 'geolocation' in navigator

  const current = await Geolocation.checkPermissions()
  if (current.location === 'granted' || current.coarseLocation === 'granted') return true
  if (current.location === 'denied' && current.coarseLocation === 'denied') return false

  const next = await Geolocation.requestPermissions()
  return next.location === 'granted' || next.coarseLocation === 'granted'
}

export async function readCurrentPosition(): Promise<{ coordinates: LngLat; accuracy: number }> {
  if (Capacitor.isNativePlatform()) {
    const allowed = await ensureLocationPermission()
    if (!allowed) throw new Error('Location permission denied')

    const position = await Geolocation.getCurrentPosition(GPS_OPTIONS)
    return {
      coordinates: toLngLat(position),
      accuracy: position.coords.accuracy
    }
  }

  return readBrowserPosition()
}

export function watchLocation(
  onPosition: (position: { coordinates: LngLat; accuracy: number }) => void,
  onError: () => void
): () => void {
  if (Capacitor.isNativePlatform()) {
    let watchId: string | undefined
    let cancelled = false

    void (async () => {
      try {
        const allowed = await ensureLocationPermission()
        if (!allowed || cancelled) {
          onError()
          return
        }

        watchId = await Geolocation.watchPosition(GPS_OPTIONS, (position, error) => {
          if (cancelled) return
          if (error || !position) {
            onError()
            return
          }
          onPosition({
            coordinates: toLngLat(position),
            accuracy: position.coords.accuracy
          })
        })
      } catch {
        if (!cancelled) onError()
      }
    })()

    return () => {
      cancelled = true
      if (watchId) void Geolocation.clearWatch({ id: watchId })
    }
  }

  if (!('geolocation' in navigator)) {
    onError()
    return () => undefined
  }

  const watchId = navigator.geolocation.watchPosition(
    (position) => {
      onPosition({
        coordinates: [position.coords.longitude, position.coords.latitude],
        accuracy: position.coords.accuracy
      })
    },
    onError,
    GPS_OPTIONS
  )

  return () => navigator.geolocation.clearWatch(watchId)
}

function toLngLat(position: Position): LngLat {
  return [position.coords.longitude, position.coords.latitude]
}

function readBrowserPosition(): Promise<{ coordinates: LngLat; accuracy: number }> {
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
