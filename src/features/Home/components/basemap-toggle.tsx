import type { StyleSpecification } from 'maplibre-gl'
import { cn } from '@/lib/utils'
import type { BasemapMode } from '../services/type'

const SATELLITE_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    'esri-imagery': {
      type: 'raster',
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'
    },
    'esri-labels': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Labels © Esri'
    }
  },
  layers: [
    { id: 'satellite', type: 'raster', source: 'esri-imagery' },
    { id: 'satellite-labels', type: 'raster', source: 'esri-labels' }
  ]
}

export const SATELLITE_STYLES = {
  light: SATELLITE_STYLE,
  dark: SATELLITE_STYLE
}

type BasemapToggleProps = {
  value: BasemapMode
  onChange: (value: BasemapMode) => void
  className?: string
}

type BasemapOptionProps = {
  pressed: boolean
  onClick: () => void
  children: string
}

export function BasemapToggle({ value, onChange, className }: BasemapToggleProps) {
  return (
    <div
      role='group'
      aria-label='Chế độ nền bản đồ'
      className={cn(
        'border-border bg-background absolute top-2 right-2 z-10 flex overflow-hidden rounded-md border shadow-sm max-lg:top-35',
        className
      )}
    >
      <BasemapOption pressed={value === 'map'} onClick={() => onChange('map')}>
        Bản đồ
      </BasemapOption>
      <BasemapOption pressed={value === 'satellite'} onClick={() => onChange('satellite')}>
        Vệ tinh
      </BasemapOption>
    </div>
  )
}

function BasemapOption({ pressed, onClick, children }: BasemapOptionProps) {
  return (
    <button
      type='button'
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'h-8 px-2.5 text-xs font-medium transition-colors',
        'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
        pressed ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'
      )}
    >
      {children}
    </button>
  )
}
