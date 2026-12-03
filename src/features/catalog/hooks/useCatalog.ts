import { useQuery } from '@tanstack/react-query'
import { getPackage, getService, getServices, getServicePackages } from '../api/catalogApi'

export const catalogKeys = {
  services: ['catalog', 'services'] as const,
  service: (id: number) => ['catalog', 'service', id] as const,
  packages: (serviceId: number) => ['catalog', 'packages', serviceId] as const,
  package: (id: number) => ['catalog', 'package', id] as const,
}

export const useServices = () => useQuery({ queryKey: catalogKeys.services, queryFn: getServices, staleTime: 5 * 60_000 })
export const useService = (id: number) => useQuery({ queryKey: catalogKeys.service(id), queryFn: () => getService(id), enabled: id > 0, staleTime: 5 * 60_000 })
export const useServicePackages = (serviceId: number) => useQuery({ queryKey: catalogKeys.packages(serviceId), queryFn: () => getServicePackages(serviceId), enabled: serviceId > 0, staleTime: 5 * 60_000 })
export const usePackage = (id: number) => useQuery({ queryKey: catalogKeys.package(id), queryFn: () => getPackage(id), enabled: id > 0, staleTime: 5 * 60_000 })
