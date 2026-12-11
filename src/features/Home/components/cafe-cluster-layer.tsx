import { useMemo } from 'react'
import { MapClusterLayer, type MapClusterPointIcon } from '@/components/ui/map'
import type { CafePoi } from '../services/type'

const CAFE_ICON_ID = 'cafe-cup'

type CafeClusterLayerProps = {
  cafes: CafePoi[]
  onSelect: (cafe: CafePoi) => void
}

export function CafeClusterLayer({ cafes, onSelect }: CafeClusterLayerProps) {
  const data = useMemo(() => toFeatureCollection(cafes), [cafes])
  const pointIcon = useMemo(() => createCafePointIcon(), [])

  if (!pointIcon) return null

  return (
    <MapClusterLayer
      data={data}
      clusterMaxZoom={13}
      clusterRadius={48}
      clusterColors={['#fdba74', '#ea580c', '#9a3412']}
      clusterThresholds={[20, 80]}
      pointIcon={pointIcon}
      onPointClick={(feature, [longitude, latitude]) => {
        const properties = feature.properties ?? {}
        onSelect({
          id: String(properties.id ?? feature.id),
          name: String(properties.name ?? 'Quán không tên'),
          longitude,
          latitude,
          address: textOrUndefined(properties.address),
          hours: textOrUndefined(properties.hours),
          cuisine: textOrUndefined(properties.cuisine),
          phone: textOrUndefined(properties.phone),
          website: textOrUndefined(properties.website)
        })
      }}
    />
  )
}

function toFeatureCollection(cafes: CafePoi[]): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: 'FeatureCollection',
    features: cafes.map((cafe) => ({
      type: 'Feature',
      id: cafe.id,
      geometry: {
        type: 'Point',
        coordinates: [cafe.longitude, cafe.latitude]
      },
      properties: {
        id: cafe.id,
        name: cafe.name,
        address: cafe.address ?? '',
        hours: cafe.hours ?? '',
        cuisine: cafe.cuisine ?? '',
        phone: cafe.phone ?? '',
        website: cafe.website ?? ''
      }
    }))
  }
}

function textOrUndefined(value: unknown) {
  if (typeof value !== 'string') return undefined
  const text = value.trim()
  return text || undefined
}

function createCafePointIcon(): MapClusterPointIcon | null {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) return null

  context.fillStyle = '#9a3412'
  context.beginPath()
  context.arc(size / 2, size / 2, 30, 0, Math.PI * 2)
  context.fill()

  context.strokeStyle = '#fff7ed'
  context.lineWidth = 3
  context.lineCap = 'round'
  context.lineJoin = 'round'

  context.beginPath()
  context.moveTo(24, 16)
  context.quadraticCurveTo(28, 11, 24, 7)
  context.moveTo(34, 16)
  context.quadraticCurveTo(38, 11, 34, 7)
  context.stroke()

  context.beginPath()
  context.moveTo(18, 22)
  context.lineTo(18, 40)
  context.quadraticCurveTo(18, 50, 28, 50)
  context.lineTo(36, 50)
  context.quadraticCurveTo(46, 50, 46, 40)
  context.lineTo(46, 22)
  context.closePath()
  context.stroke()

  context.beginPath()
  context.arc(46, 32, 8, -Math.PI / 2, Math.PI / 2)
  context.stroke()

  return {
    id: CAFE_ICON_ID,
    image: context.getImageData(0, 0, size, size),
    pixelRatio: 2,
    size: 1
  }
}
