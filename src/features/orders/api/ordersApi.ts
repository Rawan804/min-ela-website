import { axiosClient } from '../../../shared/services/axiosClient'
import type {
  DraftDetails,
  OrderSummary,
  OrdersQuery,
  PaginatedOrders,
  StartDraftResponse,
  UpdateDraftInput,
  UpdateDraftResponse,
} from '../types/order.types'

const V1 = '/v1'

// مفتاح جديد لكل عملية. مرّريه من برّا إذا بدك تعيدي نفس العملية بنفس المفتاح.
const newIdempotencyKey = () => crypto.randomUUID()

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

export async function fetchDraft(orderId: string): Promise<DraftDetails> {
  const response = await axiosClient.get<DraftDetails>(`${V1}/orders/${encodeURIComponent(orderId)}`)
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