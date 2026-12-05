import { FLOWS, stepKey } from '../../booking/flows/booking.flows'
import { createInitialData } from '../../booking/utils/bookingDefaults'
import { EMPTY_SLOT } from '../../booking/utils/bookingSchedule'
import type { BookingData, ServiceId } from '../../booking/types/booking.types'
import type { DraftAddressSelection, DraftDetails, OrderWindow } from '../types/order.types'
import { isBoxRentalServiceCode } from '../../catalog/api/catalogApi'

function slotFromWindow(window: OrderWindow | null | undefined) {
  return window
    ? { date: window.startAt.slice(0, 10), window: { startAt: window.startAt, endAt: window.endAt } }
    : EMPTY_SLOT
}

function addressFromSelection(selection: DraftAddressSelection | undefined) {
  if (!selection) return createInitialData().route.origin
  const { snapshot } = selection
  return {
    addressId: selection.addressId ?? undefined,
    label: snapshot.label,
    addressLine: snapshot.addressLine,
    building: snapshot.building ?? '',
    accessNotes: snapshot.accessNotes ?? '',
    location: {
      formattedAddress: snapshot.addressLine,
      latitude: snapshot.latitude,
      longitude: snapshot.longitude,
      areaId: snapshot.areaId,
      areaName: snapshot.areaName,
      governorateName: snapshot.governorateName,
    },
    floor: String(snapshot.floorNo),
    elevatorType: snapshot.elevatorType,
    propertyType: snapshot.propertyType,
  }
}

export function bookingDataFromDraft(draft: DraftDetails): BookingData {
  const data = createInitialData()
  data.boxCount = draft.boxQuantity ?? 0
  data.boxAddresses = {
    delivery: addressFromSelection(draft.addresses.boxDelivery),
    return: addressFromSelection(draft.addresses.boxReturn),
  }
  data.boxSchedule = {
    delivery: slotFromWindow(draft.windows.boxDelivery),
    return: slotFromWindow(draft.windows.boxReturn),
  }
  data.route = {
    origin: addressFromSelection(draft.addresses.origin),
    destination: addressFromSelection(draft.addresses.destination),
  }
  data.moveSlot = slotFromWindow(draft.windows.moving)
  data.storage = {
    requested: draft.temporaryStorage.requested,
    startDate: draft.temporaryStorage.storageStartDate ?? '',
    endDate: draft.temporaryStorage.storageEndDate ?? '',
  }
  data.extraComponentCodes = draft.extraComponentCodes.filter((code) => !isBoxRentalServiceCode(code))
  data.packingMode = draft.extraComponentCodes.includes('PACKING') ? 'company' : null
  data.sizeMode = draft.inspectionRequested ? 'expert' : 'known'
  data.selectedPackage = draft.packageId === null
    ? null
    : { id: String(draft.packageId), name: '', inspectionRequired: draft.inspectionRequested === true }
  data.property = {
    roomsCount: draft.propertyDetails?.roomsCount ?? 0,
    areaM2: draft.propertyDetails?.areaM2 ?? 0,
    notes: draft.customerNotes ?? '',
  }
  data.inspection = { requested: draft.inspectionRequested }
  return data
}

export function confirmedStepsFor(service: ServiceId): Record<string, boolean> {
  return Object.fromEntries(FLOWS[service].map((step) => [stepKey(service, step.id), true]))
}
