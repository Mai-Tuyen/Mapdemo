import { createElement } from 'react'
import type { RouteObject } from 'react-router'
import FlyRouteView from './views'

export const flyRouteRoutes: RouteObject[] = [
  {
    path: '/fly',
    element: createElement(FlyRouteView)
  }
]
