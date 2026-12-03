/** Local demo implementations only. Live booking endpoints are not present in the current backend. */
import type {
  AcceptQuoteInput, Address, AddressInput, CalculatorEstimate, CalculatorInput, OrderConfirmation, OrderDetail,
  OrderRequest, QuoteResponse, QuoteView, Window, WindowQuery,
} from './booking.api.types'
import type { ServiceId } from '../types/booking.types'
import { MOCK_LATENCY_MS, mockEstimate, mockQuote, mockQuoteLines, mockWindows } from './booking.mock'

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
let sequence = 0
const nextId = (prefix: string) => `${prefix}-${++sequence}`

export async function getAvailabilityWindows(query: WindowQuery): Promise<Window[]> {
  await wait()
  return mockWindows(query.date, query.phase)
}

export async function estimateBoxes(input: CalculatorInput): Promise<CalculatorEstimate> {
  await wait()
  return { estimatedQuantity: mockEstimate(input.roomsCount, input.density, input.propertyCategory === 'OFFICE'), formulaVersion: 'mock-0' }
}

export async function saveAddress(input: AddressInput): Promise<Address> {
  await wait()
  return { ...input, id: nextId('address') }
}

/** `service` is the local flow key; the request itself already carries the real catalog service id. */
export async function createOrderDraft(request: OrderRequest, service: ServiceId): Promise<OrderDetail> {
  await wait()
  const id = nextId('order')
  mockOrders.set(id, { request, service })
  return { id, orderNumber: `MOCK-${sequence}`, serviceId: request.serviceId, status: 'DRAFT', version: 1 }
}

export async function requestAssessment(orderId: string, expectedVersion: number): Promise<OrderDetail> {
  await wait()
  const stored = mockOrders.get(orderId)
  return { id: orderId, orderNumber: `MOCK-${orderId.replace('order-', '')}`, serviceId: stored?.request.serviceId ?? 0, status: 'AWAITING_INSPECTION', version: expectedVersion + 1 }
}

export async function requestQuote(orderId: string, expectedVersion: number): Promise<QuoteResponse> {
  await wait()
  const stored = mockOrders.get(orderId)
  if (!stored) throw new Error('RESOURCE_NOT_FOUND')
  const lines = mockQuoteLines(stored.service, { tripCount: stored.request.transportDetails?.tripCount })
  return mockQuote(orderId, expectedVersion, lines)
}

export async function acceptQuote(orderId: string, quote: QuoteView, input: AcceptQuoteInput): Promise<OrderConfirmation> {
  await wait()
  return { orderId, orderNumber: `MOCK-${orderId.replace('order-', '')}`, status: 'CONFIRMED', version: input.expectedVersion + 1, acceptedQuoteId: quote.id }
}

export async function rejectQuote(_orderId: string, quote: QuoteView): Promise<QuoteView> {
  await wait()
  return { ...quote, status: 'REJECTED' }
}

const mockOrders = new Map<string, { request: OrderRequest; service: ServiceId }>()
