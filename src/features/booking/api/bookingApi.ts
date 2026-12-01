import { axiosClient } from '../../../shared/services/axiosClient'
import type { BookingLocation, ServiceId } from '../types/booking.types'

export interface CreateOrderRequest {
  serviceId: number
  packageId?: number
  origin: BookingLocation
  destination: BookingLocation
  boxCount?: number
  temporaryStorageRequested?: boolean
  preferredDate?: string
  expectedVersion?: number
}

const serviceIds: Record<ServiceId, number> = {
  boxes: 1,
  'boxes-move': 2,
  furniture: 3,
  full: 4,
}

export const createDraftOrder = (payload: CreateOrderRequest) =>
  axiosClient.post('/v1/orders', payload)

export const createDraftOrderForService = (
  service: ServiceId,
  details: Omit<CreateOrderRequest, 'serviceId'>,
) => createDraftOrder({ ...details, serviceId: serviceIds[service] })
