import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { LngLat } from '@/shared/type'
import { CAFE_CATALOG, fetchCafeCatalog, fetchCafesAround } from './api'

const catalogUpdatedAt = Date.now()

export function useNearbyCafesQuery(center: LngLat | null) {
  return useQuery({
    queryKey: ['home', 'cafes', center?.[0] ?? null, center?.[1] ?? null],
    queryFn: ({ signal, queryKey }) => {
      const longitude = queryKey[2]
      const latitude = queryKey[3]
      if (typeof longitude !== 'number' || typeof latitude !== 'number') {
        throw new Error('Missing map center')
      }
      return fetchCafesAround([longitude, latitude], signal)
    },
    enabled: center !== null,
    placeholderData: keepPreviousData,
    retry: false
  })
}

export function useCafeCatalogQuery() {
  return useQuery({
    queryKey: ['home', 'catalog'],
    queryFn: fetchCafeCatalog,
    initialData: CAFE_CATALOG,
    initialDataUpdatedAt: catalogUpdatedAt,
    staleTime: Infinity
  })
}
