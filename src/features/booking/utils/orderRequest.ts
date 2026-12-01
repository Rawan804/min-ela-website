import type { Address, ElevatorType, OrderRequest, OrderStopInput, StorageRequest, Window } from '../api/booking.api.types'
import { MOCK_SERVICE_IDS } from '../api/booking.mock'
import type { AddressDraft, BookingData, ServiceId } from '../types/booking.types'

export interface AddressSlot { key: string; draft: AddressDraft }

/** Addresses that must be saved (CUS-009) before an order can reference them by id. */
export function collectAddresses(service: ServiceId, d: BookingData): AddressSlot[] {
  switch (service) {
    case 'boxes': return [{ key: 'delivery', draft: d.boxAddresses.delivery }, { key: 'return', draft: d.boxAddresses.return }]
    case 'boxes-move': return [{ key: 'delivery', draft: d.boxAddresses.delivery }, { key: 'return', draft: d.boxAddresses.return }, { key: 'origin', draft: d.route.origin }, { key: 'destination', draft: d.route.destination }]
    case 'furniture': case 'full': return [{ key: 'origin', draft: d.route.origin }, { key: 'destination', draft: d.route.destination }]
  }
}

export const toAddressInput = (a: AddressDraft) => ({
  formattedAddress: a.location?.formattedAddress ?? '', latitude: a.location?.latitude ?? 0, longitude: a.location?.longitude ?? 0,
  floor: Number(a.floor), elevatorType: (a.hasElevator ? 'PASSENGER' : 'NONE') as ElevatorType,
})

const addDays = (iso: string, days: number) => new Date(Date.parse(iso) + days * 86_400_000).toISOString()

/** The spec requires start/end for storage; Figma only asks for a duration, so it starts when the service ends. TODO(API): confirm. */
function storageWindow(service: ServiceId, d: BookingData): StorageRequest | null {
  const anchor: Window | null = service === 'boxes' ? d.boxSchedule.return.window : d.moveSlot.window
  if (!d.storage.requested || !anchor) return null
  return { requestedStartAt: anchor.endAt, requestedEndAt: addDays(anchor.endAt, d.storage.days) }
}

export const needsAssessment = (service: ServiceId, d: BookingData) =>
  (service === 'furniture' && d.sizeMode === 'expert') ||
  (service === 'full' && Boolean(d.selectedPackage?.inspectionRequired || d.inspection.requested))

export function buildOrderRequest(service: ServiceId, d: BookingData, ids: Record<string, Address>): OrderRequest {
  const stop = (stopType: OrderStopInput['stopType'], key: string, window?: Window | null): OrderStopInput =>
    ({ stopType, addressId: ids[key]?.id ?? '', ...(window ? { window } : {}) })
  const storage = storageWindow(service, d)
  const storageNote = d.storage.requested && !storage ? `تخزين مؤقت لمدة ${d.storage.days} أيام (يُحدد الموعد بعد المعاينة).` : undefined
  const base = { serviceId: MOCK_SERVICE_IDS[service], ...(storage ? { storage } : {}) }
  switch (service) {
    case 'boxes':
      return { ...base, boxDetails: { quantity: d.boxCount }, stops: [stop('BOX_DELIVERY', 'delivery', d.boxSchedule.delivery.window), stop('BOX_RETURN_PICKUP', 'return', d.boxSchedule.return.window)] }
    case 'boxes-move':
      return { ...base, boxDetails: { quantity: d.boxCount }, stops: [stop('BOX_DELIVERY', 'delivery', d.boxSchedule.delivery.window), stop('BOX_RETURN_PICKUP', 'return', d.boxSchedule.return.window), stop('PICKUP', 'origin', d.moveSlot.window), stop('DROPOFF', 'destination')] }
    case 'furniture': {
      const known = d.sizeMode === 'known'
      return { ...base, ...(known ? { transportDetails: { tripCount: d.tripCount } } : {}), ...(storageNote ? { customerNotes: storageNote } : {}),
        stops: [stop('PICKUP', 'origin', known ? d.moveSlot.window : null), stop('DROPOFF', 'destination')] }
    }
    case 'full': {
      const notes = [d.property.notes.trim(), storageNote].filter(Boolean).join('\n')
      return { ...base, packageId: d.selectedPackage?.id, propertyDetails: { roomsCount: d.property.roomsCount, areaM2: d.property.areaM2 },
        ...(notes ? { customerNotes: notes } : {}), stops: [stop('PICKUP', 'origin', d.moveSlot.window), stop('DROPOFF', 'destination')] }
    }
  }
}
