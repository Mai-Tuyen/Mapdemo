import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import {
  CoffeeIcon,
  CompassIcon,
  HeartIcon,
  LocateFixedIcon,
  MoonIcon,
  PlaneIcon,
  RouteIcon,
  SlidersHorizontalIcon,
  SunIcon
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { CafeFilter, CafeFilterOption, CafeTab, CatalogCafe } from '../services/type'
import { MobileCafeList } from './mobile-cafe-list'

type MobileCafeSheetProps = {
  query: string
  onQueryChange: (value: string) => void
  filter: CafeFilter
  onFilterChange: (value: CafeFilter) => void
  filters: CafeFilterOption[]
  tab: CafeTab
  onTabChange: (value: string) => void
  cafes: CatalogCafe[]
  count: number
  selectedId?: string
  onSelect: (id: string) => void
  isDark: boolean
  onToggleTheme: () => void
}

export function MobileCafeSheet({
  query,
  onQueryChange,
  filter,
  onFilterChange,
  filters,
  tab,
  onTabChange,
  cafes,
  count,
  selectedId,
  onSelect,
  isDark,
  onToggleTheme
}: MobileCafeSheetProps) {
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

  const handleNavPress = (value: CafeTab) => {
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
          <Button type='button' variant='secondary' size='icon' className='rounded-xl' asChild>
            <Link to='/fly' aria-label='Hành trình bay 3D'>
              <PlaneIcon />
            </Link>
          </Button>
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
          {filters.map((item) => (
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
              <TabsContent value='explore' className='min-h-0 flex-1 overflow-y-auto px-3 data-[state=inactive]:hidden'>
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
                className='text-muted-foreground data-active:text-primary dark:data-active:text-primary h-auto! flex-col gap-0.5 rounded-md py-1 text-[11px] font-medium data-active:bg-transparent dark:data-active:bg-transparent'
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => handleNavPress('explore')}
              >
                <CompassIcon />
                Khám phá
              </TabsTrigger>
              <TabsTrigger
                value='favorites'
                className='text-muted-foreground data-active:text-primary dark:data-active:text-primary h-auto! flex-col gap-0.5 rounded-md py-1 text-[11px] font-medium data-active:bg-transparent dark:data-active:bg-transparent'
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => handleNavPress('favorites')}
              >
                <HeartIcon />
                Yêu thích
              </TabsTrigger>
              <TabsTrigger
                value='route'
                className='text-muted-foreground data-active:text-primary dark:data-active:text-primary h-auto! flex-col gap-0.5 rounded-md py-1 text-[11px] font-medium data-active:bg-transparent dark:data-active:bg-transparent'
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
