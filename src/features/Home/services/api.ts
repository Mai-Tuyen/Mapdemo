import type { LngLat } from '@/shared/type'
import type { CatalogCafe, CafePoi, DrivingRoute, OsrmResponse, OverpassResponse } from './type'

const DRESEL = 'https://ovp.dresel.systems'
const FALLBACK_URL = 'https://maps.vk.com/osm/tools/overpass/api/interpreter'

// Regional extracts updated nightly. The public global servers (including
// maps.mail.ru) time out or return 504 often enough to miss the first paint.
const REGION_URL = {
  asia: `${DRESEL}/api-as/interpreter`,
  europe: `${DRESEL}/api/interpreter`,
  africa: `${DRESEL}/api-af/interpreter`,
  northAmerica: `${DRESEL}/api-na/interpreter`,
  centralAmerica: `${DRESEL}/api-ca/interpreter`,
  southAmerica: `${DRESEL}/api-sa/interpreter`,
  oceania: `${DRESEL}/api-oc/interpreter`
} as const

const RADIUS_METERS = 1000
const REQUEST_TIMEOUT_MS = 10_000

export const FALLBACK_CENTER: LngLat = [2.3522, 48.8566]

export const CAFE_CATALOG: CatalogCafe[] = [
  {
    id: 'tranquil',
    name: 'Tranquil Books & Coffee',
    rating: 4.8,
    hours: '08:00 – 22:30',
    distance: '420 m',
    tags: ['Yên tĩnh', 'Đọc sách'],
    note: 'Tầng 2 có bàn gỗ dài, ổ cắm dưới ghế, hợp ngồi code buổi chiều.',
    coords: '21.0294, 105.8471',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBwuH7yUmjxC-9OgCQpNp8rSlX57oF4Law3YyPTY20_3oID8qJQAF56eTuNS_elXYOUiLRjK-LH3d9AW3y2dWFzpVG0mXowAWvjs0hDEY0uJAQ9wcYO0JpmLmhqbX3vU-aL2Q-RBLgnsiui4-x87n9ZMrlP68yejhJK4H5HM0KLM165Vk_KmmxLqf8gdEh_adt6isQHP2vBng-6mP5RxTU7e2Up-iEtKvjBXgkjStrDylhZU0a0lg',
    favorited: true,
    filters: ['viewport', 'quiet', 'work']
  },
  {
    id: 'blackbird',
    name: 'Blackbird Coffee',
    rating: 4.7,
    hours: '07:30 – 21:30',
    distance: '580 m',
    tags: ['Rang xay', 'Ban công'],
    coords: '21.0279, 105.8492',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCAfeKJAgzA4C4a5B1tGgDPzG7krq4pUIAPkQomz-oo-j4wsy-r5yJo0qRp0aKL-7w2sNDr6J5YIx-dXV5B2Mvk8ecUhIT-Feyzq_6Zm6bGqkKneDmCGjNThiPgf1tZ-ipOy4LPlTPOcVQM6BkNcKuIScEZm0ErqbAHe33IkTiHNcNQZxKY_H7GWlwvI2Yd0o2rEXGFvevLil6ZjoMiJIHsWffNrXGw81eqeeb_2jO4hefwnjX09YGJ',
    favorited: true,
    filters: ['viewport']
  },
  {
    id: 'refined',
    name: 'Refined Coffee',
    rating: 4.5,
    hours: '07:00 – 23:00',
    distance: '910 m',
    tags: ['Hợp làm việc', 'Mở khuya'],
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDo2mLdGTPyty04Bn7bF5oyO1T9Z5TnV12RxbVtJVB0svcgd8e0_Qd7wTsXamw8VeommWvv0_OPbdQkglPHOl-ARhriowSp9A0XEkclpJMnJTjF6hobbUfTnBzGNRHBsVHGVPUY2v7OMhVTMu0uecfCUKT4EjmLUXl_6nMzpecyAKUEVecuCstk5B8uFgfOtVyHjGWhg_FA82Hexd6avBnOa11wd9pvZvZF6k3bNYtwiKbCyWGa',
    filters: ['viewport', 'work']
  },
  {
    id: 'loading-t',
    name: 'Loading T Café',
    rating: 4.6,
    hours: '08:00 – 22:00',
    distance: '740 m',
    tags: ['Vintage', 'Nhà Pháp cổ'],
    note: 'Cà phê trứng ngon, tầng 2 nhà Pháp cổ ánh sáng vàng ấm.',
    coords: '21.0261, 105.8468',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDo2mLdGTPyty04Bn7bF5oyO1T9Z5TnV12RxbVtJVB0svcgd8e0_Qd7wTsXamw8VeommWvv0_OPbdQkglPHOl-ARhriowSp9A0XEkclpJMnJTjF6hobbUfTnBzGNRHBsVHGVPUY2v7OMhVTMu0uecfCUKT4EjmLUXl_6nMzpecyAKUEVecuCstk5B8uFgfOtVyHjGWhg_FA82Hexd6avBnOa11wd9pvZvZF6k3bNYtwiKbCyWGa',
    favorited: true,
    filters: ['quiet']
  }
]

export function fetchCafeCatalog(): Promise<CatalogCafe[]> {
  return Promise.resolve(CAFE_CATALOG)
}

export async function fetchCafesAround(center: LngLat, signal?: AbortSignal): Promise<CafePoi[]> {
  const [lng, lat] = center
  const query = `[out:json][timeout:10];nwr["amenity"="cafe"](around:${RADIUS_METERS},${lat},${lng});out center;`
  const data = await queryOverpass([interpreterFor(lng, lat), FALLBACK_URL], query, signal)

  return (data.elements ?? []).flatMap((element) => {
    const latitude = element.lat ?? element.center?.lat
    const longitude = element.lon ?? element.center?.lon
    if (latitude == null || longitude == null) return []

    const tags = element.tags ?? {}
    const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ')
    const address = [street, tags['addr:city']].filter(Boolean).join(', ')

    return [
      {
        id: `${element.type}/${element.id}`,
        name: tags.name?.trim() || 'Quán không tên',
        longitude,
        latitude,
        address: address || undefined,
        hours: tags.opening_hours?.trim() || undefined,
        cuisine: tags.cuisine?.trim() || undefined,
        phone: (tags.phone || tags['contact:phone'])?.trim() || undefined,
        website: (tags.website || tags['contact:website'])?.trim() || undefined
      }
    ]
  })
}

export async function fetchDrivingRoute(from: LngLat, to: LngLat, signal?: AbortSignal): Promise<DrivingRoute> {
  const url = `https://router.project-osrm.org/route/v1/driving/${from[0]},${from[1]};${to[0]},${to[1]}?overview=full&geometries=geojson`
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`OSRM request failed: ${response.status}`)
  }

  const data = (await response.json()) as OsrmResponse
  const route = data.routes?.[0]
  if (data.code !== 'Ok' || !route?.geometry?.coordinates?.length) {
    throw new Error('OSRM returned no route')
  }

  return {
    coordinates: route.geometry.coordinates,
    distanceMeters: route.distance,
    durationSeconds: route.duration
  }
}

export function formatRouteSummary(route: DrivingRoute) {
  const kilometers = route.distanceMeters / 1000
  const distance = kilometers >= 10 ? `${Math.round(kilometers)} km` : `${kilometers.toFixed(1)} km`
  const minutes = Math.max(1, Math.round(route.durationSeconds / 60))
  return `${distance} · ${minutes} phút`
}

/** Fraction (0–1) of `coordinates` already covered by `point`, snapped to the nearest segment. */
export function progressAlongRoute(coordinates: LngLat[], point: LngLat) {
  if (coordinates.length < 2) return 0

  let total = 0
  let bestDistance = Number.POSITIVE_INFINITY
  let traveled = 0

  for (let index = 1; index < coordinates.length; index += 1) {
    const start = coordinates[index - 1]
    const end = coordinates[index]
    const length = equirectangular(start, end)
    const fraction = closestFraction(start, end, point)
    const projected: LngLat = [start[0] + (end[0] - start[0]) * fraction, start[1] + (end[1] - start[1]) * fraction]
    const distance = equirectangular(projected, point)
    if (distance < bestDistance) {
      bestDistance = distance
      traveled = total + length * fraction
    }
    total += length
  }

  if (total === 0) return 0
  return Math.min(1, Math.max(0, traveled / total))
}

export function movedFar(from: LngLat, to: LngLat) {
  const scale = Math.cos((((from[1] + to[1]) / 2) * Math.PI) / 180)
  return Math.hypot((to[0] - from[0]) * scale, to[1] - from[1]) > 0.002
}

function interpreterFor(longitude: number, latitude: number): string {
  if (longitude <= -30) {
    if (latitude >= 24 || (latitude >= 14.5 && longitude <= -90)) return REGION_URL.northAmerica
    if (latitude >= 6) return REGION_URL.centralAmerica
    return REGION_URL.southAmerica
  }

  if (latitude <= -11 && longitude >= 110) return REGION_URL.oceania
  if (latitude < 0 && longitude >= 141) return REGION_URL.oceania
  if (latitude >= 35 && longitude >= -26 && longitude <= 45) return REGION_URL.europe
  if (longitude >= 34 && longitude <= 63 && latitude >= 12 && latitude <= 33) return REGION_URL.asia
  if (latitude <= 38 && latitude >= -36 && longitude >= -20 && longitude <= 52) return REGION_URL.africa
  return REGION_URL.asia
}

async function queryOverpass(urls: string[], query: string, signal?: AbortSignal): Promise<OverpassResponse> {
  let lastError: unknown

  for (const url of urls) {
    try {
      return await fetchOverpass(url, query, signal)
    } catch (error) {
      if (signal?.aborted) throw error
      lastError = error
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Overpass request failed')
}

async function fetchOverpass(url: string, query: string, signal?: AbortSignal): Promise<OverpassResponse> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: new URLSearchParams({ data: query }),
    signal: mergeSignals(signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS))
  })

  if (!response.ok) {
    throw new Error(`Overpass request failed: ${response.status}`)
  }

  const body = await response.text()
  if (!body.trimStart().startsWith('{')) {
    throw new Error('Overpass response was not JSON')
  }

  const data = JSON.parse(body) as OverpassResponse
  if (!Array.isArray(data.elements)) {
    throw new Error('Overpass response missing elements')
  }

  return data
}

function mergeSignals(parent: AbortSignal | undefined, timeout: AbortSignal) {
  if (!parent) return timeout
  return AbortSignal.any([parent, timeout])
}

function closestFraction(start: LngLat, end: LngLat, point: LngLat) {
  const scale = Math.cos((((start[1] + end[1]) / 2) * Math.PI) / 180)
  const abx = (end[0] - start[0]) * scale
  const aby = end[1] - start[1]
  const apx = (point[0] - start[0]) * scale
  const apy = point[1] - start[1]
  const lengthSquared = abx * abx + aby * aby
  if (lengthSquared === 0) return 0
  return Math.min(1, Math.max(0, (apx * abx + apy * aby) / lengthSquared))
}

function equirectangular(a: LngLat, b: LngLat) {
  const scale = Math.cos((((a[1] + b[1]) / 2) * Math.PI) / 180)
  return Math.hypot((b[0] - a[0]) * scale, b[1] - a[1])
}
