import { type MapViewport } from '@/components/ui/map'

export default function MapViewportComponent({ viewport }: { viewport: MapViewport }) {
  return (
    <div className='bg-background/80 absolute top-2 left-2 z-10 flex flex-wrap gap-x-3 gap-y-1 rounded border px-2 py-1.5 font-mono text-xs backdrop-blur'>
      <span>
        <span className='text-muted-foreground'>lng:</span> {viewport?.center?.[0]?.toFixed(3)}
      </span>
      <span>
        <span className='text-muted-foreground'>lat:</span> {viewport?.center?.[1]?.toFixed(3)}
      </span>
      <span>
        <span className='text-muted-foreground'>zoom:</span> {viewport?.zoom?.toFixed(1)}
      </span>
      <span>
        <span className='text-muted-foreground'>bearing:</span> {viewport?.bearing?.toFixed(1)}°
      </span>
      <span>
        <span className='text-muted-foreground'>pitch:</span> {viewport?.pitch?.toFixed(1)}°
      </span>
    </div>
  )
}
