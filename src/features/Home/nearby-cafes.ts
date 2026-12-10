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

type OverpassElement = {
  type: string
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

type OverpassResponse = {
  elements?: OverpassElement[]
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

async function queryOverpass(
  urls: string[],
  query: string,
  signal?: AbortSignal
): Promise<OverpassResponse> {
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

export async function fetchCafesAround(center: [number, number], signal?: AbortSignal): Promise<CafePoi[]> {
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
