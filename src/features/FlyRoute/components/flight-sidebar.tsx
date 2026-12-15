import { Link } from 'react-router'
import { MapIcon, MoonIcon, PauseIcon, PlaneIcon, PlayIcon, SunIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'
import { formatAltitude, formatDistance, formatElapsed } from '../services/api'
import { PLAYBACK_SPEEDS, type FlightPlan, type FlightTelemetry, type PlaybackSpeed } from '../services/type'

type FlightSidebarProps = {
  plan: FlightPlan
  telemetry: FlightTelemetry
  follow: boolean
  isDark: boolean
  onToggleTheme: () => void
  onTogglePlayback: () => void
  onSpeedChange: (speed: PlaybackSpeed) => void
  onSeek: (seconds: number) => void
  onSelectWaypoint: (waypointId: string) => void
  onShowOverview: () => void
  onToggleFollow: () => void
  onRestart: () => void
}

export function FlightSidebar({
  plan,
  telemetry,
  follow,
  isDark,
  onToggleTheme,
  onTogglePlayback,
  onSpeedChange,
  onSeek,
  onSelectWaypoint,
  onShowOverview,
  onToggleFollow,
  onRestart
}: FlightSidebarProps) {
  const activeIndex = Math.max(
    0,
    plan.waypoints.findIndex((waypoint) => waypoint.id === telemetry.activeWaypointId)
  )
  const active = plan.waypoints[activeIndex]
  const upcoming = plan.waypoints[activeIndex + 1]
  const speedValue = PLAYBACK_SPEEDS.some((speed) => speed === telemetry.speed) ? String(telemetry.speed) : ''

  return (
    <aside className='bg-sidebar text-sidebar-foreground z-10 flex max-h-[46dvh] w-full shrink-0 flex-col overflow-y-auto border-t lg:h-full lg:max-h-none lg:w-[420px] lg:overflow-hidden lg:border-t-0 lg:border-r'>
      <header className='bg-surface-lowest relative flex items-center justify-between gap-3 border-b px-5 pt-5 pr-14 pb-4'>
        <div className='flex min-w-0 items-center gap-3'>
          <div className='bg-primary text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-md shadow-sm'>
            <PlaneIcon aria-hidden />
          </div>
          <div className='min-w-0'>
            <h1 className='font-heading text-xl font-semibold tracking-tight'>Hành trình bay</h1>
            <p className='text-muted-foreground truncate text-xs'>
              {plan.callsign} · {plan.originCode} → {plan.destinationCode}
            </p>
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

      <div className='flex flex-col lg:min-h-0 lg:flex-1 lg:overflow-hidden'>
        <div className='flex flex-col gap-3 border-b px-5 py-4'>
          <div className='flex items-end justify-between gap-3'>
            <div>
              <p className='text-muted-foreground text-xs'>Độ cao hiện tại</p>
              <p className='font-heading text-3xl font-semibold tracking-tight'>
                {formatAltitude(telemetry.altitudeMeters)}
              </p>
            </div>
            <p className='text-muted-foreground pb-1 text-right text-xs'>
              {upcoming ? `${active.name} → ${upcoming.name}` : active.name}
              <span className='mt-1 block font-mono'>
                {formatElapsed(telemetry.elapsedSeconds)} / {formatElapsed(plan.durationSeconds)}
              </span>
            </p>
          </div>

          <label className='flex flex-col gap-1.5'>
            <span className='text-muted-foreground flex items-center justify-between text-xs'>
              Tiến trình mô phỏng
              <span className='font-mono'>{Math.round(telemetry.progress * 100)}%</span>
            </span>
            <input
              type='range'
              min={0}
              max={plan.durationSeconds}
              step={1}
              value={telemetry.elapsedSeconds}
              aria-label='Tua thời gian mô phỏng'
              className='accent-primary w-full'
              onChange={(event) => onSeek(Number(event.target.value))}
            />
          </label>

          <div className='flex items-center gap-2'>
            <Button
              type='button'
              size='icon'
              aria-label={telemetry.playing ? 'Tạm dừng' : 'Phát'}
              onClick={onTogglePlayback}
            >
              {telemetry.playing ? <PauseIcon /> : <PlayIcon />}
            </Button>
            <ToggleGroup
              type='single'
              value={speedValue}
              spacing={2}
              aria-label='Tốc độ mô phỏng'
              onValueChange={(value) => {
                if (!value) return
                onSpeedChange(Number(value) as PlaybackSpeed)
              }}
            >
              {PLAYBACK_SPEEDS.map((speed) => (
                <ToggleGroupItem
                  key={speed}
                  value={String(speed)}
                  variant='outline'
                  size='sm'
                  className='data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:border-primary rounded-full'
                >
                  {speed}×
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className='flex flex-wrap gap-2'>
            <Button type='button' variant={follow ? 'default' : 'outline'} size='sm' onClick={onToggleFollow}>
              {follow ? 'Đang theo dõi' : 'Theo dõi máy bay'}
            </Button>
            <Button type='button' variant='outline' size='sm' onClick={onShowOverview}>
              <MapIcon data-icon='inline-start' />
              Toàn cảnh
            </Button>
            <Button type='button' variant='ghost' size='sm' onClick={onRestart}>
              Phát lại
            </Button>
          </div>

          <p className='text-muted-foreground text-xs leading-relaxed'>
            {plan.title} · {formatDistance(plan.distanceMeters)}. Đường nét đứt là quỹ đạo kế hoạch, vệt vàng là phần đã
            bay. Độ cao vẽ trên quả địa cầu được phóng đại ×{plan.altitudeScale}; số mét là độ cao thật.
          </p>
        </div>

        <ol className='px-3 py-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto' aria-label='Waypoint'>
          {plan.waypoints.map((waypoint, index) => {
            const activeStop = waypoint.id === telemetry.activeWaypointId
            return (
              <li key={waypoint.id}>
                <button
                  type='button'
                  className={cn(
                    'flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors',
                    activeStop ? 'bg-primary/10' : 'hover:bg-muted'
                  )}
                  onClick={() => onSelectWaypoint(waypoint.id)}
                >
                  <span
                    className={cn(
                      'flex size-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold',
                      activeStop
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border text-muted-foreground'
                    )}
                    aria-hidden
                  >
                    {index + 1}
                  </span>
                  <span className='min-w-0 flex-1'>
                    <span className='block truncate text-sm font-medium'>
                      {waypoint.name}
                      <span className='text-muted-foreground font-normal'> · {waypoint.code}</span>
                    </span>
                    <span className='text-muted-foreground font-mono text-xs'>
                      {formatElapsed(waypoint.secondsFromStart)}
                    </span>
                  </span>
                  <span className='font-mono text-sm'>{formatAltitude(waypoint.altitudeMeters)}</span>
                </button>
              </li>
            )
          })}
        </ol>

        <div className='border-t px-5 py-3'>
          <Link to='/' className='text-primary text-sm font-medium'>
            Về bản đồ quán
          </Link>
        </div>
      </div>
    </aside>
  )
}
