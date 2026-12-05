import type { AddressDraft, BookingData } from '../types/booking.types'
import { EMPTY_SLOT } from './bookingSchedule'

export const emptyAddress = (): AddressDraft => ({
  location: null,
  label: '',
  addressLine: '',
  building: '',
  accessNotes: '',
  floor: '',
  elevatorType: null,
  propertyType: null,
})

export const createInitialData = (): BookingData => ({
  boxCount: 0,
  calculator: { category: null, rooms: 0, density: null },
  boxAddresses: { delivery: emptyAddress(), return: emptyAddress() },
  boxSchedule: { delivery: EMPTY_SLOT, return: EMPTY_SLOT },
  route: { origin: emptyAddress(), destination: emptyAddress() },
  moveSlot: EMPTY_SLOT,
  storage: { requested: null, startDate: '', endDate: '' },
  packingMode: null,
  extraComponentCodes: [],
  sizeMode: null,
  selectedPackage: null,
  property: { roomsCount: 0, areaM2: 0, notes: '' },
  inspection: { requested: null },
})
