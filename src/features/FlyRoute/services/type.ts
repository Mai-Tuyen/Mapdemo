export const PLAYBACK_SPEEDS = [1, 10, 20, 60] as const

export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number]

export const DEFAULT_PLAYBACK_SPEED: PlaybackSpeed = 20

export type FlightWaypoint = {
  id: string
  code: string
  name: string
  longitude: number
  latitude: number
  /** True height above the WGS84 ellipsoid, in meters. */
  altitudeMeters: number
  secondsFromStart: number
}

export type FlightSample = {
  longitude: number
  latitude: number
  altitudeMeters: number
  secondsFromStart: number
  waypointId?: string
}

export type FlightPlan = {
  id: string
  callsign: string
  title: string
  originCode: string
  destinationCode: string
  originName: string
  destinationName: string
  durationSeconds: number
  distanceMeters: number
  altitudeScale: number
  waypoints: FlightWaypoint[]
  samples: FlightSample[]
}

export type FlightTelemetry = {
  altitudeMeters: number
  longitude: number
  latitude: number
  progress: number
  elapsedSeconds: number
  activeWaypointId: string
  playing: boolean
  speed: number
}
