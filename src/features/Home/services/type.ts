import type { LngLat } from '@/shared/type'

export type CafePoi = {
  id: string
  name: string
  longitude: number
  latitude: number
  address?: string
  hours?: string
  cuisine?: string
  phone?: string
  website?: string
}

export type RouteStatus = 'idle' | 'loading' | 'error' | 'ready'

export type DrivingRoute = {
  coordinates: LngLat[]
  distanceMeters: number
  durationSeconds: number
}

export type DrivingRouteRequest = {
  from: LngLat
  to: LngLat
  signal?: AbortSignal
}

export type OsrmResponse = {
  code?: string
  routes?: {
    distance: number
    duration: number
    geometry: { coordinates: LngLat[] }
  }[]
}

export type OverpassElement = {
  type: string
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

export type OverpassResponse = {
  elements?: OverpassElement[]
}

export type CafeFilter = 'viewport' | 'quiet' | 'work'

export type CafeTab = 'explore' | 'favorites' | 'route'

export type BasemapMode = 'map' | 'satellite'

export type CafeFilterOption = {
  value: CafeFilter
  label: string
  mobileLabel: string
}

export type CatalogCafe = {
  id: string
  name: string
  rating: number
  hours: string
  distance: string
  tags: string[]
  note?: string
  coords?: string
  image: string
  favorited?: boolean
  filters: CafeFilter[]
}
