import { createElement } from 'react'
import type { RouteObject } from 'react-router'
import HomeView from './views'

export const homeRoutes: RouteObject[] = [
  {
    path: '/',
    element: createElement(HomeView)
  }
]
