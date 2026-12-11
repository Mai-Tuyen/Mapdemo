import type { ReactNode } from 'react'
import { HeartIcon, NavigationIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { CatalogCafe } from '../services/type'

type CafeListProps = {
  cafes: CatalogCafe[]
  selectedId?: string
  onSelect: (id: string) => void
  countLabel: ReactNode
}

export function CafeList({ cafes, selectedId, onSelect, countLabel }: CafeListProps) {
  return (
    <div className='flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto p-5'>
      <div className='flex items-center justify-between gap-2'>
        <p className='text-muted-foreground text-xs'>{countLabel}</p>
        <span className='text-primary text-xs font-semibold'>Gần nhất</span>
      </div>

      {cafes.map((cafe) => {
        const isSelected = cafe.id === selectedId

        return (
          <Card
            key={cafe.id}
            size='sm'
            role='button'
            tabIndex={0}
            onClick={() => onSelect(cafe.id)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onSelect(cafe.id)
              }
            }}
            className={cn(
              'cursor-pointer rounded-md ring-0 [--card-spacing:--spacing(3.5)]',
              isSelected ? 'border-primary border-2 shadow-sm' : 'border-border hover:border-muted-foreground/40 border'
            )}
          >
            <CardHeader className='grid-cols-1 gap-3'>
              <div className='flex items-start gap-3'>
                <img
                  src={cafe.image}
                  alt={`Không gian ${cafe.name}`}
                  width={80}
                  height={80}
                  loading='lazy'
                  decoding='async'
                  fetchPriority='low'
                  className='border-border size-20 shrink-0 rounded border object-cover'
                />
                <div className='flex min-w-0 flex-1 flex-col gap-1'>
                  <div className='flex items-start justify-between gap-2'>
                    <CardTitle className='font-sans text-base leading-snug font-semibold'>{cafe.name}</CardTitle>
                    <Button
                      type='button'
                      variant='secondary'
                      size='icon-sm'
                      aria-label={cafe.favorited ? 'Đã lưu yêu thích' : 'Lưu quán yêu thích'}
                      className={cn(
                        'size-8 shrink-0 rounded-full',
                        cafe.favorited ? 'bg-secondary text-primary' : 'bg-surface-high text-muted-foreground'
                      )}
                      onClick={(event) => event.stopPropagation()}
                    >
                      <HeartIcon className={cn(cafe.favorited && 'fill-current')} />
                    </Button>
                  </div>
                  <p className='text-muted-foreground text-xs tabular-nums'>
                    <span className='text-primary font-semibold'>{cafe.rating} ★</span>
                    {' · '}
                    {cafe.hours}
                    {' · '}
                    {cafe.distance}
                  </p>
                  <div className='flex flex-wrap items-center gap-1.5 pt-0.5'>
                    {cafe.tags.map((tag, index) => (
                      <Badge
                        key={tag}
                        variant='secondary'
                        className={cn(
                          'h-auto rounded-full px-2 py-0.5 text-xs font-medium',
                          index === 0 && isSelected
                            ? 'bg-secondary text-secondary-foreground'
                            : 'bg-surface-high text-muted-foreground'
                        )}
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardHeader>

            {cafe.note ? (
              <CardContent>
                <div className='bg-surface-low border-border rounded border px-3 py-2'>
                  <p className='text-muted-foreground text-xs text-pretty'>{cafe.note}</p>
                </div>
              </CardContent>
            ) : null}

            {(cafe.coords || isSelected) && (
              <CardFooter className='justify-between gap-2'>
                {cafe.coords ? (
                  <span className='text-muted-foreground font-mono text-xs tabular-nums'>{cafe.coords}</span>
                ) : (
                  <span />
                )}
                <Button
                  type='button'
                  variant={isSelected ? 'default' : 'outline'}
                  size='sm'
                  onClick={(event) => event.stopPropagation()}
                >
                  <NavigationIcon data-icon='inline-start' />
                  Chỉ đường
                </Button>
              </CardFooter>
            )}
          </Card>
        )
      })}
    </div>
  )
}
