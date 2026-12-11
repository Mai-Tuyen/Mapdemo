import { useEffect, useRef } from 'react'
import { useMap } from '@/components/ui/map'
import type { LngLat } from '@/shared/type'
import { movedFar } from '../services/api'

export function RecenterMap({ target }: { target: LngLat }) {
  const { map } = useMap()
  const applied = useRef(target)

  useEffect(() => {
    if (!map) return
    if (applied.current[0] === target[0] && applied.current[1] === target[1]) return
    const current = map.getCenter()
    applied.current = target
    if (!movedFar([current.lng, current.lat], target)) return
    map.flyTo({ center: target, zoom: Math.max(map.getZoom(), 14), duration: 700 })
  }, [map, target])

  return null
}
