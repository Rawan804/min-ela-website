import type { AddressDraft, BookingData } from '../types/booking.types'
import { EMPTY_SLOT } from './bookingSchedule'

export const emptyAddress = (): AddressDraft => ({ location: null, floor: '', hasElevator: null, propertyType: null })

export const createInitialData = (): BookingData => ({
  boxCount: 0,
  calculator: { category: null, rooms: 0, density: null },
  boxAddresses: { delivery: emptyAddress(), return: emptyAddress() },
  boxSchedule: { delivery: EMPTY_SLOT, return: EMPTY_SLOT },
  route: { origin: emptyAddress(), destination: emptyAddress() },
  moveSlot: EMPTY_SLOT,
  storage: { requested: null, days: 7 },
  sizeMode: 'known',
  tripCount: 1,
  expertSlot: EMPTY_SLOT,
  selectedPackage: null,
  property: { roomsCount: 0, areaM2: 0, notes: '' },
  inspection: { requested: null, slot: EMPTY_SLOT },
})
