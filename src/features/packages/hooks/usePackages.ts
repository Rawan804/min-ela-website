import { useQuery } from '@tanstack/react-query'
import { getServicePackages } from '../api/packages.api'

export function usePackages(serviceId: number) {
  return useQuery({ queryKey: ['catalog', 'packages', serviceId], queryFn: () => getServicePackages(serviceId), enabled: serviceId > 0, staleTime: 5 * 60_000 })
}
