import { HomeMap } from '../components/home-map'
import { SidebarCoffeeList } from '../components/sidebar-coffee-list'
import { useHomeMap } from '../hooks/use-home-map'
import { useTheme } from '@/hooks/use-theme'

const HomeView = () => {
  const { theme, isDark, toggleTheme } = useTheme()
  const map = useHomeMap()

  return (
    <div className='bg-background pointer-events-auto relative flex h-dvh w-full flex-col lg:flex-row'>
      <SidebarCoffeeList isDark={isDark} onToggleTheme={toggleTheme} />
      <HomeMap theme={theme} state={map} />
    </div>
  )
}

export default HomeView
