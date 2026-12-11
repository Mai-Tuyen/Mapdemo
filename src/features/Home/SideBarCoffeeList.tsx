import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  CheckIcon,
  CoffeeIcon,
  CompassIcon,
  HeartIcon,
  LocateFixedIcon,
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
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle
} from '@/components/ui/drawer'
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

const FILTERS: { value: CafeFilter; label: string; mobileLabel: string }[] = [
  { value: 'viewport', label: 'Trong khung hình', mobileLabel: 'Tìm khu vực này' },
  { value: 'quiet', label: 'Yên tĩnh', mobileLabel: 'Yên tĩnh' },
  { value: 'work', label: 'Hợp làm việc', mobileLabel: 'Làm việc' }
]

const SideBarCoffeeList = ({ isDark, onToggleTheme }: SideBarCoffeeListProps) => {
  const [tab, setTab] = useState('explore')
  const [filter, setFilter] = useState<CafeFilter>('quiet')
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
  const favoritedCafes = CAFES.filter((cafe) => cafe.favorited)
  const areaCafes = queryMatched.length > 0 ? queryMatched : CAFES
  const mobileCafes = tab === 'favorites' ? favoritedCafes : areaCafes

  return (
    <>
      <MobileCafeSheet
        query={query}
        onQueryChange={setQuery}
        filter={filter}
        onFilterChange={setFilter}
        tab={tab}
        onTabChange={setTab}
        cafes={mobileCafes}
        count={mobileCafes.length}
        selectedId={selectedId}
        onSelect={setSelectedId}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
      />
      <aside className='bg-sidebar text-sidebar-foreground relative hidden h-full w-[420px] shrink-0 flex-col border-r lg:flex'>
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
          variant='secondary'
          size='icon'
          className='absolute top-4 right-4 z-10'
          aria-label={isDark ? 'Chuyển sang sáng' : 'Chuyển sang tối'}
          onClick={onToggleTheme}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </Button>
      </header>

      <Tabs value={tab} onValueChange={setTab} className='flex min-h-0 flex-1 flex-col gap-0'>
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
            {FILTERS.map((item) => (
              <ToggleGroupItem
                key={item.value}
                value={item.value}
                variant='outline'
                size='sm'
                className='data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:border-primary rounded-full'
              >
                {filter === item.value ? <CheckIcon data-icon='inline-start' /> : null}
                {item.label}
                {item.value === 'viewport' ? ` (${viewportCount})` : ''}
              </ToggleGroupItem>
            ))}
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
            cafes={favoritedCafes}
            selectedId={selectedId}
            onSelect={setSelectedId}
            countLabel={
              <>
                Đã lưu <span className='text-foreground font-semibold'>{favoritedCafes.length} quán</span>
              </>
            }
          />
        </TabsContent>

        <TabsContent value='route' className='text-muted-foreground flex-1 px-5 py-4 text-sm'>
          Lập lộ trình giữa các quán yêu thích.
        </TabsContent>
      </Tabs>
    </aside>
    </>
  )
}

type MobileCafeSheetProps = {
  query: string
  onQueryChange: (value: string) => void
  filter: CafeFilter
  onFilterChange: (value: CafeFilter) => void
  tab: string
  onTabChange: (value: string) => void
  cafes: Cafe[]
  count: number | null
  selectedId?: string
  onSelect: (id: string) => void
  isDark: boolean
  onToggleTheme: () => void
}

const MobileCafeSheet = ({
  query,
  onQueryChange,
  filter,
  onFilterChange,
  tab,
  onTabChange,
  cafes,
  count,
  selectedId,
  onSelect,
  isDark,
  onToggleTheme
}: MobileCafeSheetProps) => {
  const [open, setOpen] = useState(false)
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const title = tab === 'route' ? 'Chỉ đường' : `${count} quán ${tab === 'favorites' ? 'yêu thích' : 'trong khu vực'}`
  const panelHeight = 'min(58dvh, calc(100dvh - 10.5rem))'

  useLayoutEffect(() => {
    const root = document.documentElement
    const measure = () => {
      const navHeight = navRef.current?.offsetHeight || 64
      root.style.setProperty('--mobile-nav', `${navHeight}px`)
      root.style.setProperty('--mobile-sheet', open ? panelHeight : `${navHeight}px`)
    }

    measure()
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('resize', measure)
      root.style.removeProperty('--mobile-nav')
      root.style.removeProperty('--mobile-sheet')
    }
  }, [open, panelHeight, container])

  const handleNavPress = (value: string) => {
    if (value === tab) {
      setOpen((current) => !current)
      return
    }
    onTabChange(value)
    setOpen(true)
  }

  return (
    <div ref={setContainer} className='pointer-events-none absolute inset-0 z-20 flex flex-col lg:hidden'>
      <div className='dark pointer-events-auto flex flex-col gap-3 px-3 pt-3'>
        <form
          role='search'
          className='bg-background text-foreground flex items-center gap-2 rounded-full py-1.5 pr-1.5 pl-3 shadow-lg'
          onSubmit={(event) => event.preventDefault()}
        >
          <CoffeeIcon className='text-primary size-5 shrink-0' aria-hidden />
          <Input
            type='search'
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            aria-label='Tìm quán cà phê'
            placeholder='Tìm quán, phố hoặc vibe...'
            className='h-9 rounded-none border-0 bg-transparent px-1 py-0 text-sm shadow-none focus-visible:ring-0'
          />
          <Button
            type='button'
            variant='secondary'
            size='icon'
            aria-label={isDark ? 'Chuyển sang sáng' : 'Chuyển sang tối'}
            className='rounded-xl'
            onClick={onToggleTheme}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </Button>
          <Button type='button' variant='secondary' size='icon' aria-label='Bộ lọc' className='rounded-xl'>
            <SlidersHorizontalIcon />
          </Button>
        </form>

        <ToggleGroup
          type='single'
          value={filter}
          onValueChange={(value) => {
            if (value) onFilterChange(value as CafeFilter)
          }}
          spacing={2}
          className='flex flex-wrap'
          aria-label='Lọc quán'
        >
          {FILTERS.map((item) => (
            <ToggleGroupItem
              key={item.value}
              value={item.value}
              size='sm'
              className='bg-background text-foreground hover:bg-background data-[state=on]:bg-primary data-[state=on]:text-primary-foreground aria-pressed:bg-background aria-pressed:text-foreground data-[state=on]:aria-pressed:bg-primary data-[state=on]:aria-pressed:text-primary-foreground h-8 rounded-full border-0 px-3 shadow-md'
            >
              {item.value === 'viewport' ? <LocateFixedIcon data-icon='inline-start' /> : null}
              {item.mobileLabel}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {container ? (
        <Tabs value={tab} className='pointer-events-none mt-auto gap-0'>
          <Drawer open={open} onOpenChange={setOpen} modal={false} direction='bottom' container={container}>
            <DrawerContent
              className='dark bg-background pointer-events-auto h-[calc(var(--panel)-var(--mobile-nav,76px))] max-h-none gap-0 overflow-hidden rounded-t-[28px] p-0 shadow-xl before:hidden data-[state=closed]:pointer-events-none data-[vaul-drawer-direction=bottom]:bottom-(--mobile-nav) data-[vaul-drawer-direction=bottom]:mt-0 [&>div:first-child]:mt-2 [&>div:first-child]:h-1 [&>div:first-child]:w-10'
              style={{ '--panel': panelHeight } as CSSProperties}
            >
              <DrawerHeader className='flex-row items-center justify-between px-4 pt-1 pb-2 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left'>
                <DrawerTitle className='font-sans text-sm font-semibold'>{title}</DrawerTitle>
                <DrawerDescription className={tab === 'explore' ? 'text-xs' : 'sr-only'}>
                  {tab === 'explore' ? 'Gần nhất' : 'Danh sách quán trên bản đồ'}
                </DrawerDescription>
              </DrawerHeader>
              <TabsContent
                value='explore'
                className='min-h-0 flex-1 overflow-y-auto px-3 data-[state=inactive]:hidden'
              >
                <MobileCafeList cafes={cafes} selectedId={selectedId} onSelect={onSelect} />
              </TabsContent>
              <TabsContent
                value='favorites'
                className='min-h-0 flex-1 overflow-y-auto px-3 data-[state=inactive]:hidden'
              >
                <MobileCafeList cafes={cafes} selectedId={selectedId} onSelect={onSelect} />
              </TabsContent>
              <TabsContent
                value='route'
                className='text-muted-foreground min-h-0 flex-1 px-4 py-3 text-sm data-[state=inactive]:hidden'
              >
                Lập lộ trình giữa các quán yêu thích.
              </TabsContent>
            </DrawerContent>
          </Drawer>
          <div ref={navRef} className='dark pointer-events-auto relative z-[60] mt-auto'>
            <TabsList
              className='border-border bg-background grid h-auto! min-h-16 w-full grid-cols-3 items-stretch gap-1 rounded-none border-t px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]'
              aria-label='Chế độ bản đồ'
            >
              <TabsTrigger
                value='explore'
                className='text-muted-foreground data-active:bg-transparent data-active:text-primary dark:data-active:bg-transparent dark:data-active:text-primary h-auto! flex-col gap-0.5 rounded-md py-1 text-[11px] font-medium'
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => handleNavPress('explore')}
              >
                <CompassIcon />
                Khám phá
              </TabsTrigger>
              <TabsTrigger
                value='favorites'
                className='text-muted-foreground data-active:bg-transparent data-active:text-primary dark:data-active:bg-transparent dark:data-active:text-primary h-auto! flex-col gap-0.5 rounded-md py-1 text-[11px] font-medium'
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => handleNavPress('favorites')}
              >
                <HeartIcon />
                Yêu thích
              </TabsTrigger>
              <TabsTrigger
                value='route'
                className='text-muted-foreground data-active:bg-transparent data-active:text-primary dark:data-active:bg-transparent dark:data-active:text-primary h-auto! flex-col gap-0.5 rounded-md py-1 text-[11px] font-medium'
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => handleNavPress('route')}
              >
                <RouteIcon />
                Chỉ đường
              </TabsTrigger>
            </TabsList>
          </div>
        </Tabs>
      ) : null}
    </div>
  )
}

const MobileCafeList = ({
  cafes,
  selectedId,
  onSelect
}: {
  cafes: Cafe[]
  selectedId?: string
  onSelect: (id: string) => void
}) => {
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
              'cursor-pointer rounded-2xl bg-card py-3 ring-0 [--card-spacing:--spacing(3)]',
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

export default SideBarCoffeeList
