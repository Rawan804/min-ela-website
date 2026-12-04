import type { LucideIcon } from 'lucide-react'
import type { CalculatorDensity, OrderConfirmation, OrderDetail, PackagePropertyCategory, QuoteView, Window } from '../api/booking.api.types'

export type ServiceId = 'boxes' | 'boxes-move' | 'furniture' | 'full'
export type BoxCountMode = 'manual' | 'calculator'
export interface BoxSchedule {
  deliveryDate: string
  deliveryTime: string
  returnDate: string
  returnTime: string
}
export interface ServiceOptionData { id: ServiceId; title: string; description: string; note: string; icon: LucideIcon; visual: LucideIcon; image?: string }

export interface BookingLocation {
  formattedAddress: string
  latitude?: number
  longitude?: number
  areaId?: string
  areaName?: string
  governorateId?: number
  governorateName?: string
  isCovered?: boolean
}
export type AddressPropertyType = 'APARTMENT' | 'HOUSE' | 'VILLA' | 'OFFICE' | 'WAREHOUSE' | 'SHOP' | 'OTHER'
export interface AddressDraft {
  location: BookingLocation | null
  label: string
  addressLine: string
  building: string
  accessNotes: string
  floor: string
  elevatorType: 'NONE' | 'PASSENGER' | 'FREIGHT' | null
  propertyType: AddressPropertyType | null
  addressId?: string
}
export interface SlotDraft { date: string; window: Window | null }
export interface CalculatorDraft { category: PackagePropertyCategory | null; rooms: number; density: CalculatorDensity | null }
export interface StorageDraft { requested: boolean | null; days: number }
export type SizeMode = 'known' | 'expert'
export interface SelectedPackage { id: string; name: string; inspectionRequired: boolean }
export interface PropertyDraft { roomsCount: number; areaM2: number; notes: string }
export interface InspectionDraft { requested: boolean | null; slot: SlotDraft }

/** Everything the user enters. Kept in one object so values survive step navigation. */
export interface BookingData {
  boxCount: number
  calculator: CalculatorDraft
  boxAddresses: { delivery: AddressDraft; return: AddressDraft }
  boxSchedule: { delivery: SlotDraft; return: SlotDraft }
  route: { origin: AddressDraft; destination: AddressDraft }
  moveSlot: SlotDraft
  storage: StorageDraft
  sizeMode: SizeMode | null
  selectedPackage: SelectedPackage | null
  property: PropertyDraft
  inspection: InspectionDraft
}

export type QuoteState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'unsupported'; message: string }
  | { status: 'error'; message: string }
  | { status: 'assessment'; order: OrderDetail; message: string }
  | { status: 'quoted'; order: OrderDetail; quote: QuoteView }
  | { status: 'accepted'; confirmation: OrderConfirmation }
  | { status: 'rejected' }

export type StepId = 'quantity' | 'addresses' | 'schedule' | 'route' | 'storage' | 'sizeMode' | 'package' | 'property' | 'inspection' | 'review'
