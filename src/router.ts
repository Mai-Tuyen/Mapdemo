import { createBrowserRouter } from 'react-router'
import { homeRoutes } from '@/features/Home/router'
import { flyRouteRoutes } from '@/features/FlyRoute/router'

export const router = createBrowserRouter([...homeRoutes, ...flyRouteRoutes])
