import { createBrowserRouter } from 'react-router'
import { homeRoutes } from '@/features/Home/router'

export const router = createBrowserRouter([...homeRoutes])
