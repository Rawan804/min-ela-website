import type { BookingData, ServiceId } from '../types/booking.types'
import { isServiceId } from '../constants'

const STORAGE_KEY = 'min-ela:guest-booking'

export interface GuestBookingSnapshot {
  service: ServiceId
  data: BookingData
  confirmed: Record<string, boolean>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isBookingData(value: unknown): value is BookingData {
  if (!isRecord(value)) return false
  const boxAddresses = value.boxAddresses
  const boxSchedule = value.boxSchedule
  const route = value.route
  const storage = value.storage
  return typeof value.boxCount === 'number'
    && isRecord(value.calculator)
    && isRecord(boxAddresses) && isRecord(boxAddresses.delivery) && isRecord(boxAddresses.return)
    && isRecord(boxSchedule) && isRecord(boxSchedule.delivery) && isRecord(boxSchedule.return)
    && isRecord(route) && isRecord(route.origin) && isRecord(route.destination)
    && isRecord(value.moveSlot) && isRecord(storage)
    && (storage.requested === null || typeof storage.requested === 'boolean')
    && (value.packingMode === null || value.packingMode === 'self' || value.packingMode === 'company')
    && Array.isArray(value.extraComponentCodes) && value.extraComponentCodes.every((code) => typeof code === 'string')
    && (value.sizeMode === null || value.sizeMode === 'known' || value.sizeMode === 'expert')
    && (value.selectedPackage === null || isRecord(value.selectedPackage))
    && isRecord(value.property) && isRecord(value.inspection)
}

function isGuestBookingSnapshot(value: unknown): value is GuestBookingSnapshot {
  return isRecord(value)
    && typeof value.service === 'string'
    && isServiceId(value.service)
    && isBookingData(value.data)
    && isRecord(value.confirmed)
    && Object.values(value.confirmed).every((confirmed) => typeof confirmed === 'boolean')
}

export function saveGuestBooking(snapshot: GuestBookingSnapshot) {
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
}

export function readGuestBooking(service: ServiceId): GuestBookingSnapshot | null {
  const raw = window.sessionStorage.getItem(STORAGE_KEY)
  if (!raw) return null

  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    window.sessionStorage.removeItem(STORAGE_KEY)
    throw new Error('تعذر استعادة تفاصيل طلبك. أعد تعبئة البيانات قبل التأكيد.')
  }

  if (!isGuestBookingSnapshot(value)) {
    window.sessionStorage.removeItem(STORAGE_KEY)
    throw new Error('تعذر استعادة تفاصيل طلبك. أعد تعبئة البيانات قبل التأكيد.')
  }

  if (value.service !== service) return null

  return {
    ...value,
    data: {
      ...value.data,
      storage: {
        requested: value.data.storage.requested,
        startDate: typeof value.data.storage.startDate === 'string' ? value.data.storage.startDate : '',
        endDate: typeof value.data.storage.endDate === 'string' ? value.data.storage.endDate : '',
      },
    },
  }
}

export function clearGuestBooking() {
  window.sessionStorage.removeItem(STORAGE_KEY)
}
