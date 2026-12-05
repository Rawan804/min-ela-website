import { axiosClient } from '../../../shared/services/axiosClient'
import type {
  AssessmentRequestInput,
  CustomerTimelineEvent,
  DraftDetails,
  OrderDetailsResult,
  OrderSummary,
  OrdersQuery,
  PaginatedOrders,
  StartDraftResponse,
  UpdateDraftInput,
  UpdateDraftResponse,
} from '../types/order.types'
import { isDraftDetails } from '../types/order.types'
import type { OrderConfirmation, Quote, QuoteAcceptInput, QuoteRejectInput, QuotesQuery } from '../types/quote.types'

const V1 = '/v1'

// مفتاح جديد لكل عملية. مرّريه من برّا إذا بدك تعيدي نفس العملية بنفس المفتاح.
export const newIdempotencyKey = () => crypto.randomUUID()

const idem = (key?: string) => ({
  'Idempotency-Key': key ?? newIdempotencyKey(),
})

export async function fetchOrders(query: OrdersQuery): Promise<PaginatedOrders> {
  const response = await axiosClient.get<PaginatedOrders>(`${V1}/orders`, { params: query })
  return response.data
}

export async function startDraft(serviceId: number, idempotencyKey?: string): Promise<StartDraftResponse> {
  const response = await axiosClient.post<StartDraftResponse>(
    `${V1}/orders`,
    { serviceId },
    { headers: idem(idempotencyKey) },
  )
  return response.data
}

/** GET /v1/orders/{orderId}: DraftDetailsResponseDto عند DRAFT وإلا OrderDetailsResponseDto (راجع isDraftDetails). */
export async function fetchOrderDetails(orderId: string): Promise<OrderDetailsResult> {
  const response = await axiosClient.get<OrderDetailsResult>(`${V1}/orders/${encodeURIComponent(orderId)}`)
  return response.data
}

/** يُرمى عندما يُطلب تحرير طلب خرج من حالة DRAFT (مثلاً بعد إصدار عرض سعر). رسالته عربية جاهزة للعرض. */
export class OrderNotDraftError extends Error {
  constructor(public orderId: string) {
    super('لم يعد هذا الطلب مسودة قابلة للتعديل. يمكنك متابعته من صفحة طلباتي.')
    this.name = 'OrderNotDraftError'
  }
}

/** شاشة المسودة: تبقى على شكل DraftDetails القديم، وترفض أي استجابة لطلب خرج من DRAFT بدل أن تنهار عند قراءة `requirements`. */
export async function fetchDraft(orderId: string): Promise<DraftDetails> {
  const details = await fetchOrderDetails(orderId)
  if (!isDraftDetails(details)) throw new OrderNotDraftError(orderId)
  return details
}

/** GET /v1/orders/{orderId}/timeline: مصفوفة أحداث مرتبة زمنياً من الباك. */
export async function fetchOrderTimeline(orderId: string): Promise<CustomerTimelineEvent[]> {
  const response = await axiosClient.get<CustomerTimelineEvent[]>(`${V1}/orders/${encodeURIComponent(orderId)}/timeline`)
  return response.data
}

/**
 * POST /v1/orders/{orderId}/quotes: الـ Body هو expectedVersion فقط (لا سعر ولا ضريبة من الواجهة).
 * Idempotency-Key مطلوب: مرّر نفس المفتاح فقط عند إعادة محاولة نفس الطلب.
 */
export async function requestOrderQuote(orderId: string, expectedVersion: number, idempotencyKey?: string): Promise<Quote> {
  const response = await axiosClient.post<Quote>(
    `${V1}/orders/${encodeURIComponent(orderId)}/quotes`,
    { expectedVersion },
    { headers: idem(idempotencyKey) },
  )
  return response.data
}

/** GET /v1/orders/{orderId}/quotes: Array مباشرة (وليس Page Envelope)، الأحدث أولاً، وقد تكون فارغة. */
export async function fetchOrderQuotes(orderId: string, query: QuotesQuery = {}): Promise<Quote[]> {
  const response = await axiosClient.get<Quote[]>(`${V1}/orders/${encodeURIComponent(orderId)}/quotes`, { params: query })
  return response.data
}

/** GET /v1/orders/{orderId}/quotes/{quoteId} */
export async function fetchOrderQuote(orderId: string, quoteId: string): Promise<Quote> {
  const response = await axiosClient.get<Quote>(`${V1}/orders/${encodeURIComponent(orderId)}/quotes/${encodeURIComponent(quoteId)}`)
  return response.data
}

/** POST /v1/orders/{orderId}/quotes/{quoteId}/reject: يغيّر حالة العرض فقط؛ لا يلغي الطلب ولا يزيد نسخته. */
export async function rejectOrderQuote(orderId: string, quoteId: string, input: QuoteRejectInput): Promise<Quote> {
  const response = await axiosClient.post<Quote>(
    `${V1}/orders/${encodeURIComponent(orderId)}/quotes/${encodeURIComponent(quoteId)}/reject`,
    input,
  )
  return response.data
}

export async function updateDraft(
  orderId: string,
  input: UpdateDraftInput,
  idempotencyKey?: string,
): Promise<UpdateDraftResponse> {
  const response = await axiosClient.patch<UpdateDraftResponse>(
    `${V1}/orders/${encodeURIComponent(orderId)}`,
    input,
    { headers: idem(idempotencyKey) },
  )
  return response.data
}

export async function deleteDraft(
  orderId: string,
  expectedVersion: number,
  idempotencyKey?: string,
): Promise<void> {
  await axiosClient.delete(`${V1}/orders/${encodeURIComponent(orderId)}`, {
    params: { expectedVersion },
    headers: idem(idempotencyKey),
  })
}

export async function restartDraft(
  orderId: string,
  expectedVersion: number,
  idempotencyKey?: string,
): Promise<OrderSummary> {
  const response = await axiosClient.post<OrderSummary>(
    `${V1}/orders/${encodeURIComponent(orderId)}/restart`,
    { expectedVersion },
    { headers: idem(idempotencyKey) },
  )
  return response.data
}

/**
 * POST /v1/orders/{orderId}/quotes/{quoteId}/accept: يتطلب consent=true وexpectedVersion الحالية وrequestHash من العرض نفسه،
 * مع Idempotency-Key جديد لكل عملية قبول (يُعاد نفس المفتاح فقط عند إعادة محاولة نفس العملية).
 */
export async function acceptOrderQuote(orderId: string, quoteId: string, input: QuoteAcceptInput, idempotencyKey?: string): Promise<OrderConfirmation> {
  const response = await axiosClient.post<OrderConfirmation>(
    `${V1}/orders/${encodeURIComponent(orderId)}/quotes/${encodeURIComponent(quoteId)}/accept`,
    input,
    { headers: idem(idempotencyKey) },
  )
  return response.data
}

/** POST /v1/orders/{orderId}/assessment-request (نقل الأثاث فقط): يرجع OrderDetailsResponseDto بحالة AWAITING_INSPECTION. */
export async function requestOrderAssessment(orderId: string, input: AssessmentRequestInput): Promise<OrderDetailsResult> {
  const response = await axiosClient.post<OrderDetailsResult>(`${V1}/orders/${encodeURIComponent(orderId)}/assessment-request`, input)
  return response.data
}
