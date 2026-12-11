import { HeartIcon, NavigationIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { CatalogCafe } from '../services/type'

type MobileCafeListProps = {
  cafes: CatalogCafe[]
  selectedId?: string
  onSelect: (id: string) => void
}

export function MobileCafeList({ cafes, selectedId, onSelect }: MobileCafeListProps) {
  if (cafes.length === 0) {
    return <p className='text-muted-foreground px-4 py-6 text-sm'>Không có quán nào trong bộ lọc này.</p>
  }

  return (
    <div className='flex flex-col gap-3 px-3 pb-3'>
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
              'bg-card cursor-pointer rounded-2xl py-3 ring-0 [--card-spacing:--spacing(3)]',
              isSelected ? 'border-primary border-2' : 'border-border border'
            )}
          >
            <CardHeader className='grid-cols-1 gap-3'>
              <div className='flex items-start gap-3'>
                <div
                  role='img'
                  aria-label={`Không gian ${cafe.name}`}
                  className='bg-surface-high size-16 shrink-0 rounded-xl bg-cover bg-center'
                  style={{ backgroundImage: `url("${cafe.image}")` }}
                />
                <div className='flex min-w-0 flex-1 flex-col gap-1'>
                  <div className='flex items-start justify-between gap-2'>
                    <CardTitle className='font-sans text-sm leading-snug font-semibold'>{cafe.name}</CardTitle>
                    <Button
                      type='button'
                      variant={cafe.favorited ? 'default' : 'secondary'}
                      size='icon-sm'
                      aria-label={cafe.favorited ? 'Đã lưu yêu thích' : 'Lưu quán yêu thích'}
                      className='rounded-full'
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
                  <div className='flex flex-wrap gap-1.5 pt-0.5'>
                    {cafe.tags.slice(0, 1).map((tag) => (
                      <Badge
                        key={tag}
                        variant='secondary'
                        className={cn(
                          'h-auto rounded-full px-2 py-0.5 text-[11px] font-medium',
                          isSelected ? 'bg-primary text-primary-foreground' : 'bg-surface-high text-muted-foreground'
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
                <p className='bg-surface-low text-muted-foreground rounded-xl px-3 py-2 text-xs text-pretty'>
                  Note: {cafe.note}
                </p>
              </CardContent>
            ) : null}

            {cafe.coords || isSelected ? (
              <CardFooter className='justify-between gap-2'>
                <span className='text-muted-foreground font-mono text-[11px] tabular-nums'>{cafe.coords}</span>
                <Button type='button' size='sm' className='rounded-full' onClick={(event) => event.stopPropagation()}>
                  <NavigationIcon data-icon='inline-start' />
                  Chỉ đường
                </Button>
              </CardFooter>
            ) : null}
          </Card>
        )
      })}
    </div>
  )
}
