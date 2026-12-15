import { useQuery } from '@tanstack/react-query'
import { FLIGHT_PLAN, fetchFlightPlan } from './api'

export function useFlightPlanQuery() {
  return useQuery({
    queryKey: ['fly', 'plan'],
    queryFn: fetchFlightPlan,
    initialData: FLIGHT_PLAN,
    staleTime: Infinity
  })
}
