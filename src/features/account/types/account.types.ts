/** Local-demo order and document shapes. The current backend does not expose these resources. */
import type {
  AcceptQuoteInput, Decimal, OrderConfirmation, OrderStopType, QuoteView, Window,
} from '../../booking/api/booking.api.types'

export type { AcceptQuoteInput, Decimal, OrderConfirmation, OrderStopType, QuoteView, Window }

/** order_status_enum (spec 11). The server owns transitions; the UI never writes a status. */
export type OrderStatus =
  | 'DRAFT' | 'AWAITING_INSPECTION' | 'AWAITING_APPROVAL' | 'CONFIRMED' | 'SCHEDULED'
  | 'IN_PROGRESS' | 'RETURN_INSPECTION' | 'COMPLETED' | 'CLOSED' | 'CANCELLED'

/** TODO(API): spec names four services but not their codes. */
export type ServiceCode = 'BOX_RENTAL' | 'BOX_RENTAL_MOVING' | 'FURNITURE_MOVING' | 'FULL_MOVING'

export type AccountTab = 'requests' | 'quotes' | 'invoices' | 'guarantee'

/** COM-002 GET /me */
export interface MeView {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  role: string | { id: number; code: string; name: string }
  status: string
}

/** CUS-014 GET /orders. `displayStatus` is the customer-facing label (spec: separate from the enum). */
export interface OrderSummary {
  id: string
  orderNumber: string
  service: { id: number; code: ServiceCode; nameAr: string }   // TODO(API): shape of `service`
  package?: { id: string; nameAr: string }                      // TODO(API)
  status: OrderStatus
  displayStatus: string
  version: number
  createdAt: string                                             // TODO(API)
  updatedAt: string
}

/** TODO(API): stops are returned as snapshots; area names and ids are assumed. */
export interface OrderStopView { stopType: OrderStopType; areaId: string; areaName: string; window?: Window }

/** Milestones drive the timeline; the server decides which ones apply to the service/status. TODO(API) */
export type MilestoneCode = 'RECEIVED' | 'INSPECTION' | 'APPROVAL' | 'DELIVERY' | 'TRANSPORT_DAY' | 'RETURN_INSPECTION' | 'COMPLETED'
export type MilestoneState = 'DONE' | 'CURRENT' | 'UPCOMING'
export interface OrderMilestone { code: MilestoneCode; state: MilestoneState; at?: string }

export type AppointmentKind = 'ASSESSMENT' | 'DELIVERY' | 'MOVE' | 'RETURN'
/** TODO(API): no customer appointment DTO exists in the spec. */
export interface AppointmentView {
  kind: AppointmentKind
  status: 'REQUESTED' | 'CONFIRMED'
  window: Window
  areaId: string
  areaName: string
}

/** allowedActions drives enabled/disabled buttons (spec 9.1: UI hint, not a security guarantee). */
export type OrderAction = 'CANCEL' | 'ACCEPT_QUOTE' | 'REJECT_QUOTE' | 'REQUEST_ASSESSMENT' | 'RESCHEDULE_APPOINTMENT'

/** CUS-015 GET /orders/{id} */
export interface OrderDetail extends OrderSummary {
  stops: OrderStopView[]
  milestones: OrderMilestone[]
  appointment?: AppointmentView | null
  boxesSummary?: { total: number; returned: number }            // TODO(API)
  allowedActions: OrderAction[]
}

/**
 * CUS-017 GET /orders/{id}/quotes. The spec's QuoteView has no way to tell the "initial" offer
 * from alternatives or to carry a title: TODO(API) relation, title, agreementSummary, proposedWindow.
 */
export interface AccountQuote extends QuoteView {
  relation?: 'PRIMARY' | 'ALTERNATIVE'
  title?: string
  agreementSummary?: string
  proposedWindow?: Window
  allowedActions?: Array<'ACCEPT' | 'REJECT'>
}

/** CUS-033 InvoicePublic. `downloadUrl` is TODO(API): the spec does not define the document link. */
export interface InvoicePublic {
  id: string; invoiceNumber: string
  invoiceType: 'ORDER' | 'DEBIT_NOTE' | 'CREDIT_NOTE'
  status: 'ISSUED' | 'VOID'
  orderId: string; currencyCode: string
  serviceTotal: Decimal; depositAmountSnapshot: Decimal
  issuedAt?: string
  downloadUrl?: string | null
}

/** CUS-035 ReceiptView. `receiptNumber` and `downloadUrl` are TODO(API). */
export interface ReceiptPublic {
  id: string; orderId: string; purpose: 'SERVICE' | 'DEPOSIT'
  originalAmount: Decimal; effectiveAmount: Decimal; currencyCode: string
  paidAt: string; invoiceId?: string; correctionStatus?: 'PENDING' | 'POSTED' | 'REJECTED'
  receiptNumber?: string
  downloadUrl?: string | null
}

/** CUS-036 DepositPublicView */
export interface DepositPublicView {
  orderId: string; currencyCode: string
  requiredDeposit: Decimal; actualCollected: Decimal; effectiveHeld: Decimal
  deductions: Decimal; refundDue: Decimal; refundPending: Decimal; refunded: Decimal
  settlement?: { status: 'APPROVED' | 'COMPLETED' } | null
  disputed?: boolean
}

export interface RejectQuoteInput { expectedVersion: number; reason?: string }
export interface CancelOrderInput { expectedVersion: number; reason: string }
/** TODO(API): no reschedule endpoint for customers exists; the closest are CUS-023 and CUS-024. */
export interface RescheduleInput { expectedVersion: number; window: Window }

/** Everything the dashboard needs for one order, loaded together. */
export interface OrderBundle {
  detail: OrderDetail            // includes the summary fields
  quotes: AccountQuote[]
  invoices: InvoicePublic[]
  receipts: ReceiptPublic[]
  deposit: DepositPublicView | null
}

/**
 * The only surface the hooks talk to. `account.mock.ts` and `account.http.ts` both implement it,
 * so switching the data source never touches hooks or components. All methods return unwrapped `data`.
 */
export interface AccountApi {
  fetchMe(): Promise<MeView>                                                        // COM-002
  fetchOrders(): Promise<OrderSummary[]>                                            // CUS-014
  fetchOrderDetail(orderId: string): Promise<OrderDetail>                           // CUS-015
  fetchOrderQuotes(orderId: string): Promise<AccountQuote[]>                        // CUS-017
  fetchInvoices(orderId: string): Promise<InvoicePublic[]>                          // CUS-033
  fetchReceipts(orderId: string): Promise<ReceiptPublic[]>                          // CUS-035
  fetchDeposit(orderId: string): Promise<DepositPublicView | null>                  // CUS-036
  acceptQuote(orderId: string, quote: AccountQuote, input: AcceptQuoteInput, idempotencyKey: string): Promise<OrderConfirmation> // CUS-019
  rejectQuote(orderId: string, quoteId: string, input: RejectQuoteInput): Promise<AccountQuote>                                   // CUS-020
  cancelOrder(orderId: string, input: CancelOrderInput, idempotencyKey: string): Promise<OrderDetail>                              // CUS-021
  rescheduleAppointment(orderId: string, input: RescheduleInput): Promise<OrderDetail>                                              // not in spec
}
