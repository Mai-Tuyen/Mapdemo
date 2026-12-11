import { useEffect } from 'react'
import { useMap } from '@/components/ui/map'

export function StopFollowOnDrag({ onDrag }: { onDrag: () => void }) {
  const { map } = useMap()

  useEffect(() => {
    if (!map) return
    const stop = () => onDrag()
    map.on('dragstart', stop)
    return () => {
      map.off('dragstart', stop)
    }
  }, [map, onDrag])

  return null
}
