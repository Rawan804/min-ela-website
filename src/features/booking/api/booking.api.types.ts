/** DTOs for the booking flow. Availability / calculator contracts follow the Swagger (CUS-023, box-calculator); the rest are legacy local shapes. */
export interface ApiEnvelope<T> { data: T; requestId: string }

export type Decimal = string

export interface Window { startAt: string; endAt: string } // ISO 8601 with offset

export type OrderStopType = 'BOX_DELIVERY' | 'BOX_RETURN_PICKUP' | 'PICKUP' | 'DROPOFF'
export type ElevatorType = 'NONE' | 'PASSENGER' | 'FREIGHT'
export type PackagePropertyCategory = 'HOME' | 'OFFICE'
export type CalculatorDensity = 'low' | 'medium' | 'high'

export interface AddressInput {
  formattedAddress: string
  latitude: number
  longitude: number
  floor?: number
  elevatorType?: ElevatorType
  areaId?: string
}
export interface Address extends AddressInput { id: string }

export interface OrderStopInput { stopType: OrderStopType; addressId: string; window?: Window }
export interface BoxDetails { quantity: number }
export interface PropertyDetails { areaM2?: number; roomsCount?: number }
export interface StorageRequest { storageStartDate: string; storageEndDate: string }
export interface OrderRequest {
  serviceId: number
  packageId?: string
  stops: OrderStopInput[]
  boxDetails?: BoxDetails
  propertyDetails?: PropertyDetails
  storage?: StorageRequest
  customerNotes?: string
}

export type OrderStatus = 'DRAFT' | 'AWAITING_INSPECTION' | 'AWAITING_APPROVAL' | 'CONFIRMED' | 'SCHEDULED'
export interface OrderDetail { id: string; orderNumber: string; serviceId: number; status: OrderStatus; version: number }

/** POST /v1/box-calculator/estimate (BoxCalculatorInputDto). */
export interface CalculatorInput { serviceId: number; propertyType: PackagePropertyCategory; roomsCount: number; density: CalculatorDensity }
export interface CalculatorEstimate { estimatedQuantity: number; formulaVersion: string }

/** GET /v1/availability/windows `phase` (AvailabilityPhase enum). */
export type WindowPhase = 'boxDelivery' | 'moving' | 'boxReturn'
/** areaId is required by the backend (numeric string, e.g. the area of the address the phase happens at). */
export interface WindowQuery { serviceId: number; areaId: string; date: string; phase: WindowPhase }

export interface QuoteLineView {
  id: string; lineNo: number
  lineType: 'BASE' | 'SURCHARGE' | 'DISCOUNT' | 'TAX' | 'DEPOSIT'
  description: string; quantity?: number; unitPrice?: Decimal; lineTotal: Decimal
}
export interface QuoteView {
  id: string; orderId: string; quoteNo: string
  quoteType: 'ESTIMATE' | 'FINAL'
  status: 'ACTIVE' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED' | 'SUPERSEDED'
  baseOrderVersion: number; requestHash: string; expiresAt: string; currencyCode: string
  subtotal: Decimal; surchargeTotal: Decimal; discountTotal: Decimal; taxTotal: Decimal
  serviceTotal: Decimal; depositTotal: Decimal; grandTotal: Decimal
  lines: QuoteLineView[]
}
export interface AssessmentRequiredView { type: 'ASSESSMENT_REQUIRED'; message: string }
export type QuoteResponse = QuoteView | AssessmentRequiredView

export interface AcceptQuoteInput { expectedVersion: number; requestHash: string; consent: true }
export interface OrderConfirmation { orderId: string; orderNumber: string; status: OrderStatus; version: number; acceptedQuoteId: string }
