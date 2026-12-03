import { useQuery } from '@tanstack/react-query'
import { getAvailabilityWindows } from '../api/account.api'
import type { OrderDetail } from '../types/account.types'

/** CUS-023: bookable windows for an inspection visit on a given day. Availability is not guaranteed until confirmed. */
export function useAvailability(order: OrderDetail, date: string) {
  const areaId = order.appointment?.areaId
  return useQuery({
    queryKey: ['account', 'windows', order.service.id, areaId, date],
    queryFn: () => getAvailabilityWindows({ serviceId: order.service.id, areaId, date, phase: 'ASSESSMENT' }),
    enabled: Boolean(date),
    staleTime: 0,
  })
}
