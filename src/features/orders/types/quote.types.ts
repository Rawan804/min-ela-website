import type { OrderStatus } from './order.types'

/** أنواع عروض الأسعار مأخوذة حرفياً من Swagger (QuoteViewDto وما يرتبط به). المبالغ Strings ولا تُحسب في الواجهة. */
export type QuoteStatus = 'ACTIVE' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED' | 'SUPERSEDED'
export type QuoteType = 'ESTIMATE' | 'FINAL'
export type QuoteLineType = 'BASE' | 'SURCHARGE' | 'DISCOUNT' | 'TAX' | 'DEPOSIT'
export type PricingUnit =
  | 'FIXED' | 'PER_UNIT' | 'PER_DAY' | 'PER_PERIOD' | 'PER_UNIT_DAY'
  | 'PER_KM' | 'PER_TRIP' | 'PER_HOUR' | 'PER_SQUARE_METER'

/** الإجراءات التي ينشرها الباك فقط. حالياً REJECT وحدها؛ القبول غير منفّذ ولا يظهر. */
export type QuoteAllowedAction = 'REJECT'

export interface QuoteLine {
  id: string
  lineNo: number
  lineType: QuoteLineType
  description: string
  pricingUnit?: PricingUnit | null
  quantity?: string | null
  unitPrice?: string | null
  lineTotal: string
}

export interface Quote {
  id: string
  orderId: string
  quoteNo: number
  quoteType: QuoteType
  status: QuoteStatus
  baseOrderVersion: number
  requestHash: string
  expiresAt: string
  currencyCode: string
  subtotal: string
  surchargeTotal: string
  discountTotal: string
  taxTotal: string
  serviceTotal: string
  depositTotal: string
  grandTotal: string
  lines: QuoteLine[]
  /** null حالياً: إسقاط القبول/الاتفاقية غير منفّذ في الباك. */
  agreementSummary: Record<string, unknown> | null
  allowedActions: QuoteAllowedAction[]
}

/** POST /v1/orders/{orderId}/quotes: الـ Body هو expectedVersion فقط. */
export interface QuoteRequestInput { expectedVersion: number }

/** POST /v1/orders/{orderId}/quotes/{quoteId}/reject: reason اختياري (1..500 حرفاً). */
export interface QuoteRejectInput { expectedVersion: number; reason?: string }

/** GET /v1/orders/{orderId}/quotes: page و limit اختياريان (الافتراضي 1 و20، الحد الأعلى 100). */
export interface QuotesQuery { page?: number; limit?: number }

/** ما تحتاجه الواجهة من الطلب بعد إصدار عرض سعر ناجح. */
export interface QuotedOrderRef { id: string; orderNumber: string; version: number; status: OrderStatus }
