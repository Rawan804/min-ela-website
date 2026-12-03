import { createAddress } from '../../catalog/api/catalogApi'
import type { AddressDraft, BookingData, ServiceId } from '../../booking/types/booking.types'
import type { DraftAddressesUpdate, DraftWindows, UpdateDraftInput } from '../types/order.types'

type AddressName = 'boxDelivery' | 'boxReturn' | 'origin' | 'destination'
type EnsureAddressId = (address: AddressDraft, label: string) => Promise<string>

function slotWindow(slot: BookingData['moveSlot']) {
  return slot.window ? { startAt: slot.window.startAt, endAt: slot.window.endAt } : undefined
}

function addCalendarDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00.000Z`)
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

function storageDates(service: ServiceId, data: BookingData) {
  const anchor = service === 'boxes' || service === 'boxes-move'
    ? data.boxSchedule.return.window
    : data.moveSlot.window
  if (!anchor || data.storage.days < 1) return {}
  const storageStartDate = anchor.endAt.slice(0, 10)
  return {
    storageStartDate,
    storageEndDate: addCalendarDays(storageStartDate, data.storage.days),
  }
}

async function ensureAddressId(address: AddressDraft, label: string, ensureId: EnsureAddressId) {
  if (!address.location) return undefined
  return ensureId(address, label)
}

export async function buildDraftPatch(
  service: ServiceId,
  data: BookingData,
  existingPackageId: number | null,
  ensureId: EnsureAddressId,
): Promise<Omit<UpdateDraftInput, 'expectedVersion'>> {
  const patch: Omit<UpdateDraftInput, 'expectedVersion'> = {}

  if (service === 'boxes' || service === 'boxes-move') {
    if (data.boxCount > 0) patch.boxQuantity = data.boxCount
  }

  if (service === 'full' && data.selectedPackage) {
    const packageId = Number(data.selectedPackage.id)
    if (Number.isInteger(packageId) && packageId > 0 && packageId !== existingPackageId) patch.packageId = packageId
  }

  const addressUpdates: DraftAddressesUpdate = {}
  if (service === 'boxes' || service === 'boxes-move') {
    const boxDeliveryAddressId = await ensureAddressId(data.boxAddresses.delivery, 'استلام الصناديق', ensureId)
    const boxReturnAddressId = await ensureAddressId(data.boxAddresses.return, 'إرجاع الصناديق', ensureId)
    if (boxDeliveryAddressId) addressUpdates.boxDeliveryAddressId = boxDeliveryAddressId
    if (boxReturnAddressId) addressUpdates.boxReturnAddressId = boxReturnAddressId
  }
  if (service === 'boxes-move' || service === 'furniture' || service === 'full') {
    const originAddressId = await ensureAddressId(data.route.origin, 'عنوان الانطلاق', ensureId)
    const destinationAddressId = await ensureAddressId(data.route.destination, 'عنوان الوجهة', ensureId)
    if (originAddressId) addressUpdates.originAddressId = originAddressId
    if (destinationAddressId) addressUpdates.destinationAddressId = destinationAddressId
  }
  if (Object.keys(addressUpdates).length) patch.addresses = addressUpdates

  const windows: DraftWindows = {}
  if (service === 'boxes' || service === 'boxes-move') {
    const boxDelivery = slotWindow(data.boxSchedule.delivery)
    const boxReturn = slotWindow(data.boxSchedule.return)
    if (boxDelivery) windows.boxDelivery = boxDelivery
    if (boxReturn) windows.boxReturn = boxReturn
  }
  if (service === 'boxes-move' || service === 'full' || (service === 'furniture' && data.sizeMode === 'known')) {
    const moving = slotWindow(data.moveSlot)
    if (moving) windows.moving = moving
  }
  if (Object.keys(windows).length) patch.windows = windows

  if (service === 'full') {
    if (data.property.roomsCount > 0 || data.property.areaM2 > 0) {
      patch.propertyDetails = {
        ...(data.property.areaM2 > 0 ? { areaM2: data.property.areaM2 } : {}),
        ...(data.property.roomsCount > 0 ? { roomsCount: data.property.roomsCount } : {}),
      }
    }
    patch.customerNotes = data.property.notes.trim() || null
    if (data.selectedPackage?.inspectionRequired || data.inspection.requested !== null) {
      patch.inspectionRequested = Boolean(data.selectedPackage?.inspectionRequired || data.inspection.requested)
    }
  } else if (service === 'furniture' && data.sizeMode !== null) {
    if (data.sizeMode === 'known' && data.tripCount > 1) {
      throw new Error('يدعم النظام الحالي حفظ نقلة واحدة للأثاث فقط. عدّل عدد النقلات إلى واحدة للمتابعة.')
    }
    patch.inspectionRequested = data.sizeMode === 'expert'
  }

  if (data.storage.requested !== null) {
    patch.temporaryStorage = {
      requested: data.storage.requested,
      ...(data.storage.requested ? storageDates(service, data) : {}),
    }
  }

  return patch
}

export async function saveAddressDraft(address: AddressDraft, label: string) {
  const location = address.location
  if (!location || !location.areaId || !Number.isFinite(location.latitude) || !Number.isFinite(location.longitude) || !address.propertyType || address.floor.trim() === '' || address.hasElevator === null) {
    throw new Error(`أكمل موقع ${label} وبيانات العقار قبل حفظه.`)
  }
  const response = await createAddress({
    areaId: location.areaId,
    label,
    addressLine: location.formattedAddress,
    building: null,
    floorNo: Number(address.floor),
    elevatorType: address.hasElevator ? 'PASSENGER' : 'NONE',
    propertyType: address.propertyType,
    latitude: Number(location.latitude?.toFixed(6)),
    longitude: Number(location.longitude?.toFixed(6)),
    accessNotes: null,
  })
  return response.id
}
