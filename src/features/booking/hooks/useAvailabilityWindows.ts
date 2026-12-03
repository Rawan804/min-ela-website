import { useQuery } from '@tanstack/react-query'
import { getAvailabilityWindows } from '../api/booking.api'
import type { WindowPhase } from '../api/booking.api.types'
import type { ServiceId } from '../types/booking.types'
import { useCatalogServiceId } from './useCatalogServiceId'

export function useAvailabilityWindows(service: ServiceId, date: string, phase: WindowPhase) {
  const serviceId = useCatalogServiceId(service)
  return useQuery({
    queryKey: ['availability', service, serviceId, date, phase],
    queryFn: () => getAvailabilityWindows({ serviceId: serviceId ?? 0, date, phase }),
    enabled: Boolean(date) && serviceId !== undefined,
    staleTime: 60_000,
  })
}
