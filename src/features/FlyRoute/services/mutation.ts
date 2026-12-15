import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { FlightPlan } from './type'
import { FLIGHT_PLAN } from './api'

export function useResetFlightPlanMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => FLIGHT_PLAN,
    onSuccess: (plan) => {
      queryClient.setQueryData<FlightPlan>(['fly', 'plan'], plan)
    }
  })
}
