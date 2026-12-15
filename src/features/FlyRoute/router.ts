import { createElement, lazy, Suspense } from 'react'
import type { RouteObject } from 'react-router'

const FlyRouteView = lazy(() => import('./views'))

function FlyRouteFallback() {
  return createElement(
    'div',
    { className: 'bg-background text-muted-foreground grid h-dvh place-items-center text-sm' },
    'Đang mở bản đồ 3D…'
  )
}

export const flyRouteRoutes: RouteObject[] = [
  {
    path: '/fly',
    element: createElement(Suspense, { fallback: createElement(FlyRouteFallback) }, createElement(FlyRouteView))
  }
]
