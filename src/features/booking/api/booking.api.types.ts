/**
 * API contracts for the booking flow.
 * Source of truth: Naqlah_Sahlah_API_Specification_v1 (sections 4, 9, 10.2, 11).
 * Fields marked TODO(API) are not frozen in the spec yet.
 */
export interface ApiEnvelope<T> { data: T; requestId: string }

/** Money values are decimal strings (spec 9.1). */
export type Decimal = string

export interface Window { startAt: string; endAt: string } // ISO 8601 with offset

export type OrderStopType = 'BOX_DELIVERY' | 'BOX_RETURN_PICKUP' | 'PICKUP' | 'DROPOFF'
export type ElevatorType = 'NONE' | 'PASSENGER' | 'FREIGHT'
export type PackagePropertyCategory = 'HOME' | 'OFFICE'
export type CalculatorDensity = 'low' | 'medium' | 'high'

/** CUS-009 POST /addresses. TODO(API): exact field names (spec: coordinates, area, access fields). */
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
export interface TransportDetails { tripCount?: number }
/** Not a capacity reservation; priced manually (spec 10.2). */
export interface StorageRequest { requestedStartAt: string; requestedEndAt: string }

/** CUS-012 POST /orders */
export interface OrderRequest {
  serviceId: number
  packageId?: string
  stops: OrderStopInput[]
  boxDetails?: BoxDetails
  propertyDetails?: PropertyDetails
  transportDetails?: TransportDetails
  storage?: StorageRequest
  customerNotes?: string
}

export type OrderStatus = 'DRAFT' | 'AWAITING_INSPECTION' | 'AWAITING_APPROVAL' | 'CONFIRMED' | 'SCHEDULED'
export interface OrderDetail { id: string; orderNumber: string; serviceId: number; status: OrderStatus; version: number }

/** CUS-022 POST /box-calculator/estimate. TODO(API): coefficients and exact property fields are open. */
export interface CalculatorInput { serviceId: number; propertyCategory: PackagePropertyCategory; roomsCount: number; density: CalculatorDensity }
export interface CalculatorEstimate { estimatedQuantity: number; formulaVersion?: string }

/** CUS-023 GET /availability/windows */
export type WindowPhase = 'DELIVERY' | 'RETURN' | 'MOVE' | 'ASSESSMENT'
export interface WindowQuery { serviceId: number; date: string; phase: WindowPhase; areaId?: string }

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
/** CUS-016 may answer 422 ASSESSMENT_REQUIRED / MANUAL_PRICE_REQUIRED instead of a quote. */
export interface AssessmentRequiredView { type: 'ASSESSMENT_REQUIRED'; message: string }
export type QuoteResponse = QuoteView | AssessmentRequiredView

export interface AcceptQuoteInput { expectedVersion: number; requestHash: string; consent: true }
export interface OrderConfirmation { orderId: string; orderNumber: string; status: OrderStatus; version: number; acceptedQuoteId: string }
