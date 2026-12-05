import { createAddress, isBoxRentalServiceCode, isPackageConfigurableComponent, isTemporaryStorageComponent } from '../../catalog/api/catalogApi'
import type { AddressDraft, BookingData, ServiceId } from '../../booking/types/booking.types'
import { buildAddressInput } from '../../addresses/utils/addressForm'
import type { DraftAddressesUpdate, DraftWindows, UpdateDraftInput } from '../types/order.types'

type AddressName = 'boxDelivery' | 'boxReturn' | 'origin' | 'destination'
type EnsureAddressId = (address: AddressDraft, label: string) => Promise<string>

function slotWindow(slot: BookingData['moveSlot']) {
  return slot.window ? { startAt: slot.window.startAt, endAt: slot.window.endAt } : undefined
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
    // مدخلات الحاسبة (اختيارية) تُرسل مع boxQuantity؛ الكمية النهائية هي ما اختاره العميل وليس التقدير.
    const calc = data.calculator
    if (data.boxCount > 0 && calc.category && calc.density && calc.rooms >= 1 && calc.rooms <= 200) {
      patch.boxCalculator = { propertyType: calc.category, roomsCount: calc.rooms, density: calc.density }
    }
  }
  if (service === 'boxes-move') {
    patch.extraComponentCodes = data.packingMode === 'company' ? ['PACKING'] : []
  }

  if (service === 'full' && data.selectedPackage) {
    const packageId = Number(data.selectedPackage.id)
    if (Number.isInteger(packageId) && packageId > 0 && packageId !== existingPackageId) patch.packageId = packageId
    const allowedCodes = data.selectedPackage.allowedExtraComponentCodes
    if (allowedCodes) {
      const allowed = new Set(allowedCodes.map((code) => code.trim().toUpperCase()))
      patch.extraComponentCodes = data.extraComponentCodes.filter((code) =>
        allowed.has(code.trim().toUpperCase())
        && isPackageConfigurableComponent(code)
        && !isTemporaryStorageComponent(code)
        && !isBoxRentalServiceCode(code))
    }
  }

  const addressUpdates: DraftAddressesUpdate = {}
  if (service === 'boxes') {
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
  if (service === 'boxes') {
    const boxDelivery = slotWindow(data.boxSchedule.delivery)
    const boxReturn = slotWindow(data.boxSchedule.return)
    if (boxDelivery) windows.boxDelivery = boxDelivery
    if (boxReturn) windows.boxReturn = boxReturn
  }
  if (service === 'boxes-move') {
    const boxDelivery = slotWindow(data.boxSchedule.delivery)
    const boxReturn = slotWindow(data.boxSchedule.return)
    const moving = slotWindow(data.moveSlot)
    if (boxDelivery) windows.boxDelivery = boxDelivery
    if (moving) windows.moving = moving
    if (boxReturn) windows.boxReturn = boxReturn
  }
  if (service === 'full') {
    const boxDelivery = slotWindow(data.boxSchedule.delivery)
    const boxReturn = slotWindow(data.boxSchedule.return)
    const moving = slotWindow(data.moveSlot)
    if (boxDelivery) windows.boxDelivery = boxDelivery
    if (moving) windows.moving = moving
    if (boxReturn) windows.boxReturn = boxReturn
  }
  if (service === 'furniture') {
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
  } else if (service === 'furniture' && data.sizeMode !== null) {
    patch.inspectionRequested = data.sizeMode === 'expert'
  }

  if (data.storage.requested !== null) {
    patch.temporaryStorage = {
      requested: data.storage.requested,
      ...(data.storage.requested ? {
        storageStartDate: data.storage.startDate,
        storageEndDate: data.storage.endDate,
      } : {}),
    }
  }

  return patch
}

export async function saveAddressDraft(address: AddressDraft, label: string) {
  const location = address.location
  const input = buildAddressInput({
    label: address.label,
    addressLine: address.addressLine,
    building: address.building,
    floorNo: address.floor,
    elevatorType: address.elevatorType,
    propertyType: address.propertyType,
    accessNotes: address.accessNotes,
    location,
    areaId: location?.areaId ?? '',
    governorateId: location?.governorateId ?? null,
  })
  if (typeof input === 'string') {
    throw new Error(`أكمل موقع ${label} وبيانات العقار قبل حفظه.`)
  }
  const response = await createAddress(input)
  return response.id
}
