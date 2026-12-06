import { CoffeeIcon, NavigationIcon } from 'lucide-react'
import { MapPopup } from '@/components/ui/map'
import { Button } from '@/components/ui/button'
import type { CafePoi } from './nearby-cafes'

type CafePopupProps = {
  cafe: CafePoi
  routeStatus: 'idle' | 'loading' | 'error' | 'ready'
  routeSummary: string | null
  onClose: () => void
  onDirections: () => void
}

export function CafePopup({ cafe, routeStatus, routeSummary, onClose, onDirections }: CafePopupProps) {
  const details = [
    cafe.address,
    cafe.hours && `Giờ mở cửa: ${cafe.hours}`,
    cafe.cuisine && `Món: ${cafe.cuisine}`,
    cafe.phone,
    cafe.website
  ].filter(Boolean)

  return (
    <MapPopup
      longitude={cafe.longitude}
      latitude={cafe.latitude}
      onClose={onClose}
      closeButton
      closeOnClick={false}
      offset={22}
    >
      <div className='flex flex-col gap-2 pr-4'>
        <div className='flex items-start gap-2'>
          <CoffeeIcon className='text-primary mt-0.5 size-4 shrink-0' />
          <p className='text-sm leading-snug font-semibold'>{cafe.name}</p>
        </div>
        {details.length > 0 ? (
          <ul className='text-muted-foreground flex flex-col gap-1 text-xs'>
            {details.map((detail) => (
              <li key={detail} className='break-words'>
                {detail}
              </li>
            ))}
          </ul>
        ) : (
          <p className='text-muted-foreground font-mono text-xs'>
            {cafe.latitude.toFixed(5)}, {cafe.longitude.toFixed(5)}
          </p>
        )}
        <Button type='button' size='sm' onClick={onDirections} disabled={routeStatus === 'loading'}>
          <NavigationIcon data-icon='inline-start' />
          {routeStatus === 'loading' ? 'Đang tìm đường…' : 'Chỉ đường'}
        </Button>
        {routeStatus === 'ready' && routeSummary ? <p className='text-xs font-medium'>{routeSummary}</p> : null}
        {routeStatus === 'error' ? (
          <p className='text-destructive text-xs'>Không lấy được đường đi. Thử lại sau.</p>
        ) : null}
      </div>
    </MapPopup>
  )
}
