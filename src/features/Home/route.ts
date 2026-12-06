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

export function formatRouteSummary(route: DrivingRoute) {
  const kilometers = route.distanceMeters / 1000
  const distance = kilometers >= 10 ? `${Math.round(kilometers)} km` : `${kilometers.toFixed(1)} km`
  const minutes = Math.max(1, Math.round(route.durationSeconds / 60))
  return `${distance} · ${minutes} phút`
}
