import { useMutation } from '@tanstack/react-query'
import { fetchDrivingRoute } from './api'
import type { DrivingRouteRequest } from './type'

export function useDrivingRouteMutation() {
  return useMutation({
    mutationFn: ({ from, to, signal }: DrivingRouteRequest) => fetchDrivingRoute(from, to, signal)
  })
}
