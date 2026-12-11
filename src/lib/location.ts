import { Capacitor } from '@capacitor/core'
import { Geolocation, type Position } from '@capacitor/geolocation'
import type { LngLat } from '@/shared/type'

export type { LngLat }

const LAST_CENTER_KEY = 'phinmap:last-center'
const LAST_CENTER_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

// Network or cached fix. Used so the first screen does not wait on a GPS lock.
const QUICK_OPTIONS = {
  enableHighAccuracy: false,
  maximumAge: 300_000,
  timeout: 4_000
} as const

const GPS_OPTIONS = {
  enableHighAccuracy: true,
  maximumAge: 30_000,
  timeout: 12_000
} as const

export function readLastCenter(): LngLat | null {
  try {
    const raw = localStorage.getItem(LAST_CENTER_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { lng?: unknown; lat?: unknown; at?: unknown }
    if (typeof parsed.lng !== 'number' || typeof parsed.lat !== 'number' || typeof parsed.at !== 'number') {
      return null
    }
    if (!Number.isFinite(parsed.lng) || !Number.isFinite(parsed.lat)) return null
    if (Date.now() - parsed.at > LAST_CENTER_MAX_AGE_MS) return null
    return [parsed.lng, parsed.lat]
  } catch {
    return null
  }
}

export function rememberCenter(coordinates: LngLat) {
  try {
    localStorage.setItem(LAST_CENTER_KEY, JSON.stringify({ lng: coordinates[0], lat: coordinates[1], at: Date.now() }))
  } catch {
    // Private mode and full storage can reject writes. The map still works.
  }
}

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

        void Geolocation.getCurrentPosition(QUICK_OPTIONS)
          .then((position) => {
            if (cancelled) return
            onPosition({
              coordinates: toLngLat(position),
              accuracy: position.coords.accuracy
            })
          })
          .catch(() => undefined)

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

  let cancelled = false
  let gotFix = false

  const deliver = (position: GeolocationPosition) => {
    if (cancelled) return
    gotFix = true
    onPosition({
      coordinates: [position.coords.longitude, position.coords.latitude],
      accuracy: position.coords.accuracy
    })
  }

  // A coarse or cached fix usually returns in well under a second. The accurate
  // watch below can sit on a GPS lock until its timeout, so it must not be the
  // first signal the UI waits for.
  navigator.geolocation.getCurrentPosition(deliver, () => undefined, QUICK_OPTIONS)

  const watchId = navigator.geolocation.watchPosition(
    deliver,
    () => {
      if (!cancelled && !gotFix) onError()
    },
    GPS_OPTIONS
  )

  return () => {
    cancelled = true
    navigator.geolocation.clearWatch(watchId)
  }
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
