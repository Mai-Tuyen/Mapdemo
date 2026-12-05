import { useState, type ReactNode } from 'react'
import {
  CheckIcon,
  CoffeeIcon,
  CompassIcon,
  HeartIcon,
  MoonIcon,
  NavigationIcon,
  RouteIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  SunIcon
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'

type SideBarCoffeeListProps = {
  isDark: boolean
  onToggleTheme: () => void
}

type CafeFilter = 'viewport' | 'quiet' | 'work'

type Cafe = {
  id: string
  name: string
  rating: number
  hours: string
  distance: string
  tags: string[]
  note?: string
  coords?: string
  image: string
  favorited?: boolean
  filters: CafeFilter[]
}

const CAFES: Cafe[] = [
  {
    id: 'tranquil',
    name: 'Tranquil Books & Coffee',
    rating: 4.8,
    hours: '08:00 – 22:30',
    distance: '420 m',
    tags: ['Yên tĩnh', 'Đọc sách'],
    note: 'Tầng 2 có bàn gỗ dài, ổ cắm dưới ghế, hợp ngồi code buổi chiều.',
    coords: '21.0294, 105.8471',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBwuH7yUmjxC-9OgCQpNp8rSlX57oF4Law3YyPTY20_3oID8qJQAF56eTuNS_elXYOUiLRjK-LH3d9AW3y2dWFzpVG0mXowAWvjs0hDEY0uJAQ9wcYO0JpmLmhqbX3vU-aL2Q-RBLgnsiui4-x87n9ZMrlP68yejhJK4H5HM0KLM165Vk_KmmxLqf8gdEh_adt6isQHP2vBng-6mP5RxTU7e2Up-iEtKvjBXgkjStrDylhZU0a0lg',
    favorited: true,
    filters: ['viewport', 'quiet', 'work']
  },
  {
    id: 'blackbird',
    name: 'Blackbird Coffee',
    rating: 4.7,
    hours: '07:30 – 21:30',
    distance: '580 m',
    tags: ['Rang xay', 'Ban công'],
    coords: '21.0279, 105.8492',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCAfeKJAgzA4C4a5B1tGgDPzG7krq4pUIAPkQomz-oo-j4wsy-r5yJo0qRp0aKL-7w2sNDr6J5YIx-dXV5B2Mvk8ecUhIT-Feyzq_6Zm6bGqkKneDmCGjNThiPgf1tZ-ipOy4LPlTPOcVQM6BkNcKuIScEZm0ErqbAHe33IkTiHNcNQZxKY_H7GWlwvI2Yd0o2rEXGFvevLil6ZjoMiJIHsWffNrXGw81eqeeb_2jO4hefwnjX09YGJ',
    favorited: true,
    filters: ['viewport']
  },
  {
    id: 'refined',
    name: 'Refined Coffee',
    rating: 4.5,
    hours: '07:00 – 23:00',
    distance: '910 m',
    tags: ['Hợp làm việc', 'Mở khuya'],
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDo2mLdGTPyty04Bn7bF5oyO1T9Z5TnV12RxbVtJVB0svcgd8e0_Qd7wTsXamw8VeommWvv0_OPbdQkglPHOl-ARhriowSp9A0XEkclpJMnJTjF6hobbUfTnBzGNRHBsVHGVPUY2v7OMhVTMu0uecfCUKT4EjmLUXl_6nMzpecyAKUEVecuCstk5B8uFgfOtVyHjGWhg_FA82Hexd6avBnOa11wd9pvZvZF6k3bNYtwiKbCyWGa',
    filters: ['viewport', 'work']
  },
  {
    id: 'loading-t',
    name: 'Loading T Café',
    rating: 4.6,
    hours: '08:00 – 22:00',
    distance: '740 m',
    tags: ['Vintage', 'Nhà Pháp cổ'],
    note: 'Cà phê trứng ngon, tầng 2 nhà Pháp cổ ánh sáng vàng ấm.',
    coords: '21.0261, 105.8468',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDo2mLdGTPyty04Bn7bF5oyO1T9Z5TnV12RxbVtJVB0svcgd8e0_Qd7wTsXamw8VeommWvv0_OPbdQkglPHOl-ARhriowSp9A0XEkclpJMnJTjF6hobbUfTnBzGNRHBsVHGVPUY2v7OMhVTMu0uecfCUKT4EjmLUXl_6nMzpecyAKUEVecuCstk5B8uFgfOtVyHjGWhg_FA82Hexd6avBnOa11wd9pvZvZF6k3bNYtwiKbCyWGa',
    favorited: true,
    filters: ['quiet']
  }
]

const SideBarCoffeeList = ({ isDark, onToggleTheme }: SideBarCoffeeListProps) => {
  const [filter, setFilter] = useState<CafeFilter>('viewport')
  const [selectedId, setSelectedId] = useState(CAFES[0]?.id)
  const [query, setQuery] = useState('Hoàn Kiếm')

  const normalizedQuery = query.trim().toLowerCase()
  const queryMatched = normalizedQuery
    ? CAFES.filter(
        (cafe) =>
          cafe.name.toLowerCase().includes(normalizedQuery) ||
          cafe.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery))
      )
    : CAFES

  const filteredCafes = (queryMatched.length > 0 ? queryMatched : CAFES).filter((cafe) => cafe.filters.includes(filter))

  const viewportCount = CAFES.filter((cafe) => cafe.filters.includes('viewport')).length

  return (
    <aside className='bg-sidebar text-sidebar-foreground relative flex h-full w-full flex-col border-b lg:w-[420px] lg:shrink-0 lg:border-r lg:border-b-0'>
      <header className='bg-surface-lowest relative flex items-center justify-between gap-3 border-b px-5 pt-5 pr-14 pb-4'>
        <div className='flex items-center gap-3'>
          <div className='bg-primary text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-md shadow-sm'>
            <CoffeeIcon aria-hidden />
          </div>
          <div className='min-w-0'>
            <h1 className='font-heading text-xl font-semibold tracking-tight'>PhinMap</h1>
            <p className='text-muted-foreground text-xs'>Map coffee</p>
          </div>
        </div>
        <Button
          type='button'
          variant='outline'
          size='icon'
          className='absolute top-4 right-4 z-10'
          aria-label={isDark ? 'Chuyển sang sáng' : 'Chuyển sang tối'}
          onClick={onToggleTheme}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </Button>
      </header>

      <Tabs defaultValue='explore' className='flex min-h-0 flex-1 flex-col gap-0'>
        <div className='px-5 pt-4 pb-3'>
          <TabsList
            className='border-border bg-surface-lowest grid h-auto w-full grid-cols-3 gap-1 rounded-md border p-1'
            aria-label='Chế độ bản đồ'
          >
            <TabsTrigger
              value='explore'
              className='data-active:bg-primary data-active:text-primary-foreground rounded-md data-active:shadow-sm'
            >
              <CompassIcon data-icon='inline-start' />
              Khám phá
            </TabsTrigger>
            <TabsTrigger
              value='favorites'
              className='data-active:bg-primary data-active:text-primary-foreground rounded-md data-active:shadow-sm'
            >
              <HeartIcon data-icon='inline-start' />
              Yêu thích
            </TabsTrigger>
            <TabsTrigger
              value='route'
              className='data-active:bg-primary data-active:text-primary-foreground rounded-md data-active:shadow-sm'
            >
              <RouteIcon data-icon='inline-start' />
              Chỉ đường
            </TabsTrigger>
          </TabsList>
        </div>

        <div className='flex flex-col gap-3 border-b px-5 pb-4'>
          <form
            role='search'
            className='border-border bg-muted focus-within:border-primary flex items-center gap-2 rounded-md border px-3.5 py-2 transition-colors'
            onSubmit={(event) => event.preventDefault()}
          >
            <SearchIcon className='text-primary size-5 shrink-0' aria-hidden />
            <Input
              type='search'
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label='Tìm quán cà phê'
              placeholder='Tìm quán, phố hoặc vibe...'
              className='h-auto rounded-none border-0 bg-transparent px-0 py-0 shadow-none focus-visible:ring-0'
            />
            <Button
              type='button'
              variant='secondary'
              size='icon-sm'
              aria-label='Bộ lọc'
              className='bg-surface-high shrink-0'
            >
              <SlidersHorizontalIcon />
            </Button>
          </form>

          <ToggleGroup
            type='single'
            value={filter}
            onValueChange={(value) => {
              if (value) setFilter(value as CafeFilter)
            }}
            spacing={2}
            className='flex flex-wrap'
            aria-label='Lọc quán'
          >
            <ToggleGroupItem
              value='viewport'
              variant='outline'
              size='sm'
              className='data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:border-primary rounded-full'
            >
              {filter === 'viewport' ? <CheckIcon data-icon='inline-start' /> : null}
              Trong khung hình ({viewportCount})
            </ToggleGroupItem>
            <ToggleGroupItem
              value='quiet'
              variant='outline'
              size='sm'
              className='data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:border-primary rounded-full'
            >
              Yên tĩnh
            </ToggleGroupItem>
            <ToggleGroupItem
              value='work'
              variant='outline'
              size='sm'
              className='data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:border-primary rounded-full'
            >
              Hợp làm việc
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        <TabsContent
          value='explore'
          className='bg-surface-lowest flex min-h-0 flex-1 flex-col gap-0 data-[state=inactive]:hidden'
        >
          <CafeList
            cafes={filteredCafes}
            selectedId={selectedId}
            onSelect={setSelectedId}
            countLabel={
              <>
                Tìm thấy <span className='text-foreground font-semibold'>{filteredCafes.length} quán</span> trong khu
                vực
              </>
            }
          />
        </TabsContent>

        <TabsContent
          value='favorites'
          className='bg-surface-lowest flex min-h-0 flex-1 flex-col gap-0 data-[state=inactive]:hidden'
        >
          <CafeList
            cafes={CAFES.filter((cafe) => cafe.favorited)}
            selectedId={selectedId}
            onSelect={setSelectedId}
            countLabel={
              <>
                Đã lưu{' '}
                <span className='text-foreground font-semibold'>
                  {CAFES.filter((cafe) => cafe.favorited).length} quán
                </span>
              </>
            }
          />
        </TabsContent>

        <TabsContent value='route' className='text-muted-foreground flex-1 px-5 py-4 text-sm'>
          Lập lộ trình giữa các quán yêu thích.
        </TabsContent>
      </Tabs>
    </aside>
  )
}

type CafeListProps = {
  cafes: Cafe[]
  selectedId?: string
  onSelect: (id: string) => void
  countLabel: ReactNode
}

const CafeList = ({ cafes, selectedId, onSelect, countLabel }: CafeListProps) => {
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

export default SideBarCoffeeList
