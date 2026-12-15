import { useEffect, useRef, useState } from 'react'
import { initialTelemetry, telemetryAt } from '../services/api'
import type { FlightPlan, FlightTelemetry, PlaybackSpeed } from '../services/type'
import { mountFlightScene, type FlightFrame, type FlightSceneHandle } from './create-flight-scene'

export function useFlyScene(plan: FlightPlan) {
  const containerRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<FlightSceneHandle | null>(null)
  const [telemetry, setTelemetry] = useState<FlightTelemetry>(() => initialTelemetry(plan))
  const [follow, setFollow] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let handle: FlightSceneHandle
    let opened = false
    try {
      handle = mountFlightScene(container, plan, (frame) => {
        setTelemetry(telemetryFromFrame(plan, frame))
        if (opened) return
        opened = true
        setReady(true)
        setError(null)
        setFollow(false)
      })
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Không mở được bản đồ Cesium'
      queueMicrotask(() => {
        setReady(false)
        setError(message)
      })
      return
    }

    handleRef.current = handle

    return () => {
      handle.destroy()
      handleRef.current = null
    }
  }, [plan])

  const publish = (frame: FlightFrame | undefined) => {
    if (!frame) return
    setTelemetry(telemetryFromFrame(plan, frame))
  }

  return {
    containerRef,
    telemetry,
    follow,
    ready,
    error,
    togglePlayback: () => publish(handleRef.current?.togglePlaying()),
    setSpeed: (speed: PlaybackSpeed) => publish(handleRef.current?.setSpeed(speed)),
    seekTo: (seconds: number) => publish(handleRef.current?.seekSeconds(seconds)),
    selectWaypoint: (waypointId: string) => publish(handleRef.current?.focusWaypoint(waypointId, !follow)),
    restart: () => publish(handleRef.current?.playFromStart()),
    showOverview: () => {
      setFollow(false)
      handleRef.current?.setFollow(false)
      handleRef.current?.showOverview()
    },
    toggleFollow: () => {
      setFollow((current) => {
        const next = !current
        handleRef.current?.setFollow(next)
        return next
      })
    }
  }
}

function telemetryFromFrame(plan: FlightPlan, frame: FlightFrame): FlightTelemetry {
  return {
    ...telemetryAt(plan, frame.elapsedSeconds),
    playing: frame.playing,
    speed: frame.speed
  }
}
