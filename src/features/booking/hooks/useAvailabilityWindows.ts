import { useQuery } from '@tanstack/react-query'
import { getAvailabilityWindows } from '../api/booking.api'
import type { WindowPhase } from '../api/booking.api.types'
import type { ServiceId } from '../types/booking.types'
import { useCatalogServiceId } from './useCatalogServiceId'

export function useAvailabilityWindows(service: ServiceId, date: string, phase: WindowPhase | null, areaId: string | undefined) {
  const serviceId = useCatalogServiceId(service)
  return useQuery({
    queryKey: ['availability', service, serviceId, areaId, date, phase],
    queryFn: () => getAvailabilityWindows({ serviceId: serviceId as number, areaId: areaId as string, date, phase: phase as WindowPhase }),
    enabled: phase !== null && Boolean(date) && Boolean(areaId) && serviceId !== undefined,
    staleTime: 60_000,
  })
}
