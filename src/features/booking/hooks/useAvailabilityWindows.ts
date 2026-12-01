import { useQuery } from '@tanstack/react-query'
import { getAvailabilityWindows } from '../api/booking.api'
import { MOCK_SERVICE_IDS } from '../api/booking.mock'
import type { WindowPhase } from '../api/booking.api.types'
import type { ServiceId } from '../types/booking.types'

export function useAvailabilityWindows(service: ServiceId, date: string, phase: WindowPhase) {
  return useQuery({
    queryKey: ['availability', service, date, phase],
    queryFn: () => getAvailabilityWindows({ serviceId: MOCK_SERVICE_IDS[service], date, phase }),
    enabled: Boolean(date),
    staleTime: 60_000,
  })
}
