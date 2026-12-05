import type { LucideIcon } from 'lucide-react'
import type { CalculatorDensity, PackagePropertyCategory, Window } from '../api/booking.api.types'
import type { Quote, QuotedOrderRef } from '../../orders/types/quote.types'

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
export interface StorageDraft { requested: boolean | null; startDate: string; endDate: string }
export type SizeMode = 'known' | 'expert'
export interface SelectedPackage {
  id: string
  name: string
  inspectionRequired: boolean
  allowedExtraComponentCodes?: string[]
}
export interface PropertyDraft { roomsCount: number; areaM2: number; notes: string }
export interface InspectionDraft { requested: boolean | null }
export type PackingMode = 'self' | 'company'

/** Everything the user enters. Kept in one object so values survive step navigation. */
export interface BookingData {
  boxCount: number
  calculator: CalculatorDraft
  boxAddresses: { delivery: AddressDraft; return: AddressDraft }
  boxSchedule: { delivery: SlotDraft; return: SlotDraft }
  route: { origin: AddressDraft; destination: AddressDraft }
  moveSlot: SlotDraft
  storage: StorageDraft
  packingMode: PackingMode | null
  extraComponentCodes: string[]
  sizeMode: SizeMode | null
  selectedPackage: SelectedPackage | null
  property: PropertyDraft
  inspection: InspectionDraft
}

/** حالة طلب عرض السعر في شاشة المراجعة. `quoted` تحمل العرض الحقيقي القادم من الباك (POST /v1/orders/{orderId}/quotes). */
export type QuoteState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'unsupported'; message: string }
  | { status: 'assessment'; order: QuotedOrderRef }
  | { status: 'error'; message: string }
  | { status: 'quoted'; order: QuotedOrderRef; quote: Quote }

export type StepId = 'quantity' | 'addresses' | 'schedule' | 'route' | 'storage' | 'sizeMode' | 'packing' | 'package' | 'property' | 'review'
