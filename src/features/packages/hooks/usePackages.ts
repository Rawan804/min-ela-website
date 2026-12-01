import { useQuery } from '@tanstack/react-query'
import { getServicePackages } from '../api/packages.api'

export function usePackages(serviceId: number) {
  return useQuery({ queryKey: ['packages', serviceId], queryFn: () => getServicePackages(serviceId), staleTime: 5 * 60_000 })
}
