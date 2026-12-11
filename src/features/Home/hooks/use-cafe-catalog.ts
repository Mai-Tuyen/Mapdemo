import { useState } from 'react'
import { useCafeCatalogQuery } from '../services/query'
import type { CafeFilter, CafeFilterOption, CafeTab } from '../services/type'

const CAFE_FILTERS: CafeFilterOption[] = [
  { value: 'viewport', label: 'Trong khung hình', mobileLabel: 'Tìm khu vực này' },
  { value: 'quiet', label: 'Yên tĩnh', mobileLabel: 'Yên tĩnh' },
  { value: 'work', label: 'Hợp làm việc', mobileLabel: 'Làm việc' }
]

export function useCafeCatalog() {
  const { data } = useCafeCatalogQuery()
  const cafes = data ?? []
  const [tab, setTabState] = useState<CafeTab>('explore')
  const [filter, setFilter] = useState<CafeFilter>('quiet')
  const [selectedId, setSelectedId] = useState(cafes[0]?.id)
  const [query, setQuery] = useState('Hoàn Kiếm')

  const normalizedQuery = query.trim().toLowerCase()
  const queryMatched = normalizedQuery
    ? cafes.filter(
        (cafe) =>
          cafe.name.toLowerCase().includes(normalizedQuery) ||
          cafe.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery))
      )
    : cafes

  const matchedCafes = queryMatched.length > 0 ? queryMatched : cafes
  const filteredCafes = matchedCafes.filter((cafe) => cafe.filters.includes(filter))
  const viewportCount = cafes.filter((cafe) => cafe.filters.includes('viewport')).length
  const favoritedCafes = cafes.filter((cafe) => cafe.favorited)
  const mobileCafes = tab === 'favorites' ? favoritedCafes : matchedCafes

  const setTab = (value: string) => {
    if (value === 'explore' || value === 'favorites' || value === 'route') setTabState(value)
  }

  return {
    tab,
    setTab,
    filter,
    setFilter,
    query,
    setQuery,
    selectedId,
    setSelectedId,
    filters: CAFE_FILTERS,
    filteredCafes,
    favoritedCafes,
    mobileCafes,
    viewportCount
  }
}
