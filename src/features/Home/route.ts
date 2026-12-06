export type DrivingRoute = {
  coordinates: [number, number][]
  distanceMeters: number
  durationSeconds: number
}

type OsrmResponse = {
  code?: string
  routes?: {
    distance: number
    duration: number
    geometry: { coordinates: [number, number][] }
  }[]
}

export async function fetchDrivingRoute(
  from: [number, number],
  to: [number, number],
  signal?: AbortSignal
): Promise<DrivingRoute> {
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

/** Fraction (0–1) of `coordinates` already covered by `point`, snapped to the nearest segment. */
export function progressAlongRoute(coordinates: [number, number][], point: [number, number]) {
  if (coordinates.length < 2) return 0

  let total = 0
  let bestDistance = Number.POSITIVE_INFINITY
  let traveled = 0

  for (let index = 1; index < coordinates.length; index += 1) {
    const start = coordinates[index - 1]
    const end = coordinates[index]
    const length = equirectangular(start, end)
    const fraction = closestFraction(start, end, point)
    const projected: [number, number] = [
      start[0] + (end[0] - start[0]) * fraction,
      start[1] + (end[1] - start[1]) * fraction
    ]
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

function closestFraction(start: [number, number], end: [number, number], point: [number, number]) {
  const scale = Math.cos((((start[1] + end[1]) / 2) * Math.PI) / 180)
  const abx = (end[0] - start[0]) * scale
  const aby = end[1] - start[1]
  const apx = (point[0] - start[0]) * scale
  const apy = point[1] - start[1]
  const lengthSquared = abx * abx + aby * aby
  if (lengthSquared === 0) return 0
  return Math.min(1, Math.max(0, (apx * abx + apy * aby) / lengthSquared))
}

function equirectangular(a: [number, number], b: [number, number]) {
  const scale = Math.cos((((a[1] + b[1]) / 2) * Math.PI) / 180)
  return Math.hypot((b[0] - a[0]) * scale, b[1] - a[1])
}

export function formatRouteSummary(route: DrivingRoute) {
  const kilometers = route.distanceMeters / 1000
  const distance = kilometers >= 10 ? `${Math.round(kilometers)} km` : `${kilometers.toFixed(1)} km`
  const minutes = Math.max(1, Math.round(route.durationSeconds / 60))
  return `${distance} · ${minutes} phút`
}
