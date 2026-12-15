import { useTheme } from '@/hooks/use-theme'
import { FlightSidebar } from '../components/flight-sidebar'
import { FlyMap } from '../components/fly-map'
import { useFlyScene } from '../hooks/use-fly-scene'
import { useResetFlightPlanMutation } from '../services/mutation'
import { useFlightPlanQuery } from '../services/query'

const FlyRouteView = () => {
  const { isDark, toggleTheme } = useTheme()
  const plan = useFlightPlanQuery().data
  const scene = useFlyScene(plan)
  const resetPlan = useResetFlightPlanMutation()

  const restart = () => {
    resetPlan.mutate()
    scene.restart()
  }

  return (
    <div className='bg-background relative flex h-dvh w-full flex-col-reverse overflow-hidden lg:flex-row'>
      <FlightSidebar
        plan={plan}
        telemetry={scene.telemetry}
        follow={scene.follow}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onTogglePlayback={scene.togglePlayback}
        onSpeedChange={scene.setSpeed}
        onSeek={scene.seekTo}
        onSelectWaypoint={scene.selectWaypoint}
        onShowOverview={scene.showOverview}
        onToggleFollow={scene.toggleFollow}
        onRestart={restart}
      />
      <FlyMap containerRef={scene.containerRef} ready={scene.ready} error={scene.error} />
    </div>
  )
}

export default FlyRouteView
