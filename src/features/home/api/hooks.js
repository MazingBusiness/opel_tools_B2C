import { useQuery } from '@tanstack/react-query'
import { fetchHome } from './api'

export function useHomeQuery() {
  return useQuery({ queryKey: ['catalog', 'home'], queryFn: fetchHome, staleTime: 60_000 })
}
