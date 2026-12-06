const OVERPASS_URLS = [
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass-api.de/api/interpreter'
]
const RADIUS_METERS = 1000
const REQUEST_TIMEOUT_MS = 25_000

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

async function queryOverpass(query: string, signal?: AbortSignal): Promise<OverpassResponse> {
  let lastError: unknown

  for (const url of OVERPASS_URLS) {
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
    body: new URLSearchParams({ data: query }),
    signal: mergeSignals(signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS))
  })

  if (!response.ok) {
    throw new Error(`Overpass request failed: ${response.status}`)
  }

  const data = JSON.parse(await response.text()) as OverpassResponse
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
  const query = `[out:json][timeout:25];nwr["amenity"="cafe"](around:${RADIUS_METERS},${lat},${lng});out center;`

  const data = await queryOverpass(query, signal)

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
