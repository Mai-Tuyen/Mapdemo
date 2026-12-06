import { type MapViewport } from '@/components/ui/map'

export default function MapViewportComponent({ viewport }: { viewport: MapViewport }) {
  const lng = viewport?.center?.[0]?.toFixed(4)
  const lat = viewport?.center?.[1]?.toFixed(4)
  const zoom = viewport?.zoom?.toFixed(1)
  const bearing = viewport?.bearing?.toFixed(1)
  const pitch = viewport?.pitch?.toFixed(1)

  return (
    <>
      <div className='dark bg-background/95 text-foreground absolute bottom-[calc(var(--mobile-sheet,58dvh)+0.75rem)] left-3 z-10 rounded-full px-3 py-1.5 font-mono text-xs shadow-md lg:hidden'>
        <span className='tabular-nums'>
          {lat}, {lng}
        </span>
        <span className='text-primary ml-2 font-semibold'>Z {zoom}</span>
        <span className='text-muted-foreground ml-2 tabular-nums'>
          {bearing}° {pitch}°
        </span>
      </div>
      <div className='bg-background/80 absolute top-2 left-2 z-10 hidden flex-wrap gap-x-3 gap-y-1 rounded border px-2 py-1.5 font-mono text-xs backdrop-blur lg:flex'>
        <span>
          <span className='text-muted-foreground'>lng:</span> {viewport?.center?.[0]?.toFixed(3)}
        </span>
        <span>
          <span className='text-muted-foreground'>lat:</span> {viewport?.center?.[1]?.toFixed(3)}
        </span>
        <span>
          <span className='text-muted-foreground'>zoom:</span> {zoom}
        </span>
        <span>
          <span className='text-muted-foreground'>bearing:</span> {bearing}°
        </span>
        <span>
          <span className='text-muted-foreground'>pitch:</span> {pitch}°
        </span>
      </div>
    </>
  )
}
