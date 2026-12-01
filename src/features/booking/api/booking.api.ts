/**
 * Booking API functions. Currently backed by mocks; swap the bodies for axiosClient calls
 * (see shared/services/axiosClient.ts) without touching hooks or UI. Signatures return unwrapped `data`.
 */
import type {
  AcceptQuoteInput, Address, AddressInput, CalculatorEstimate, CalculatorInput, OrderConfirmation, OrderDetail,
  OrderRequest, QuoteResponse, QuoteView, Window, WindowQuery,
} from './booking.api.types'
import { MOCK_LATENCY_MS, MOCK_SERVICE_IDS, mockEstimate, mockQuote, mockQuoteLines, mockWindows } from './booking.mock'

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
let sequence = 0
const nextId = (prefix: string) => `${prefix}-${++sequence}`

/** CUS-023 GET /availability/windows */
export async function getAvailabilityWindows(query: WindowQuery): Promise<Window[]> {
  await wait()
  return mockWindows(query.date, query.phase)
}

/** CUS-022 POST /box-calculator/estimate */
export async function estimateBoxes(input: CalculatorInput): Promise<CalculatorEstimate> {
  await wait()
  return { estimatedQuantity: mockEstimate(input.roomsCount, input.density, input.propertyCategory === 'OFFICE'), formulaVersion: 'mock-0' }
}

/** CUS-009 POST /addresses */
export async function saveAddress(input: AddressInput): Promise<Address> {
  await wait()
  return { ...input, id: nextId('address') }
}

/** CUS-012 POST /orders (creates a DRAFT; no reservation). */
export async function createOrderDraft(request: OrderRequest): Promise<OrderDetail> {
  await wait()
  const id = nextId('order')
  mockOrders.set(id, request)
  return { id, orderNumber: `MOCK-${sequence}`, serviceId: request.serviceId, status: 'DRAFT', version: 1 }
}

/** CUS-024 POST /orders/{id}/assessment-request */
export async function requestAssessment(orderId: string, expectedVersion: number): Promise<OrderDetail> {
  await wait()
  const request = mockOrders.get(orderId)
  return { id: orderId, orderNumber: `MOCK-${orderId.replace('order-', '')}`, serviceId: request?.serviceId ?? 0, status: 'AWAITING_INSPECTION', version: expectedVersion + 1 }
}

/** CUS-016 POST /orders/{id}/quotes — the server calculates; the client never sends prices. */
export async function requestQuote(orderId: string, expectedVersion: number): Promise<QuoteResponse> {
  await wait()
  const request = mockOrders.get(orderId)
  if (!request) throw new Error('RESOURCE_NOT_FOUND')
  const key = (Object.keys(MOCK_SERVICE_IDS) as Array<keyof typeof MOCK_SERVICE_IDS>).find((k) => MOCK_SERVICE_IDS[k] === request.serviceId)
  if (!key) throw new Error('RESOURCE_NOT_FOUND')
  const lines = mockQuoteLines(key, { tripCount: request.transportDetails?.tripCount, packageId: request.packageId })
  if (key === 'full' && lines[0]?.lineTotal === '0') return { type: 'ASSESSMENT_REQUIRED', message: 'هذه الباقة تحتاج معاينة قبل التسعير.' }
  return mockQuote(orderId, expectedVersion, lines)
}

/** CUS-019 POST /orders/{id}/quotes/{quoteId}/accept (requires Idempotency-Key and a signed-in customer). */
export async function acceptQuote(orderId: string, quote: QuoteView, input: AcceptQuoteInput): Promise<OrderConfirmation> {
  await wait()
  return { orderId, orderNumber: `MOCK-${orderId.replace('order-', '')}`, status: 'CONFIRMED', version: input.expectedVersion + 1, acceptedQuoteId: quote.id }
}

/** CUS-020 POST /orders/{id}/quotes/{quoteId}/reject */
export async function rejectQuote(_orderId: string, quote: QuoteView): Promise<QuoteView> {
  await wait()
  return { ...quote, status: 'REJECTED' }
}

const mockOrders = new Map<string, OrderRequest>()
