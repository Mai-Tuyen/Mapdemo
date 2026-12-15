import { Link } from 'react-router'
import {
  CheckIcon,
  CoffeeIcon,
  CompassIcon,
  HeartIcon,
  MoonIcon,
  PlaneIcon,
  RouteIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  SunIcon
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useCafeCatalog } from '../hooks/use-cafe-catalog'
import { useIsDesktop } from '../hooks/use-is-desktop'
import type { CafeFilter } from '../services/type'
import { CafeList } from './cafe-list'
import { MobileCafeSheet } from './mobile-cafe-sheet'

type SidebarCoffeeListProps = {
  isDark: boolean
  onToggleTheme: () => void
}

export function SidebarCoffeeList({ isDark, onToggleTheme }: SidebarCoffeeListProps) {
  const {
    tab,
    setTab,
    filter,
    setFilter,
    query,
    setQuery,
    selectedId,
    setSelectedId,
    filters,
    filteredCafes,
    favoritedCafes,
    mobileCafes,
    viewportCount
  } = useCafeCatalog()
  const isDesktop = useIsDesktop()

  return (
    <>
      {isDesktop ? null : (
        <MobileCafeSheet
          query={query}
          onQueryChange={setQuery}
          filter={filter}
          onFilterChange={setFilter}
          filters={filters}
          tab={tab}
          onTabChange={setTab}
          cafes={mobileCafes}
          count={mobileCafes.length}
          selectedId={selectedId}
          onSelect={setSelectedId}
          isDark={isDark}
          onToggleTheme={onToggleTheme}
        />
      )}
      <aside className='bg-sidebar text-sidebar-foreground pointer-events-auto relative hidden h-full w-[420px] shrink-0 flex-col border-r lg:flex'>
        <header className='bg-surface-lowest relative flex items-center justify-between gap-3 border-b px-5 pt-5 pr-14 pb-4'>
          <div className='flex items-center gap-3'>
            <div className='bg-primary text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-md shadow-sm'>
              <CoffeeIcon aria-hidden />
            </div>
            <div className='min-w-0'>
              <h1 className='font-heading text-xl font-semibold tracking-tight'>PhinMap</h1>
              <p className='text-muted-foreground text-xs'>Map coffee</p>
              <Link to='/fly' className='text-primary mt-1 inline-flex items-center gap-1 text-xs font-medium'>
                <PlaneIcon className='size-3.5' aria-hidden />
                Hành trình bay 3D
              </Link>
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
              {filters.map((item) => (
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
