import { useQuery } from '@tanstack/react-query'
import { fetchCategoryPage } from './api'

export function useCategoryPageQuery(groupSlug, subSlug) {
  return useQuery({
    queryKey: ['catalog', 'category-page', groupSlug ?? '', subSlug ?? ''],
    queryFn: () => fetchCategoryPage(groupSlug, subSlug),
    enabled: Boolean(groupSlug),
    staleTime: 60_000,
    retry: false,
  })
}
