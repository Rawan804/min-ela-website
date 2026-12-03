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

export async function fetchOrders(query: OrdersQuery): Promise<PaginatedOrders> {
  const response = await axiosClient.get<PaginatedOrders>(`${V1}/orders`, { params: query })
  return response.data
}

export async function startDraft(serviceId: number): Promise<StartDraftResponse> {
  const response = await axiosClient.post<StartDraftResponse>(`${V1}/orders`, { serviceId })
  return response.data
}

export async function fetchDraft(orderId: string): Promise<DraftDetails> {
  const response = await axiosClient.get<DraftDetails>(`${V1}/orders/${encodeURIComponent(orderId)}`)
  return response.data
}

export async function updateDraft(orderId: string, input: UpdateDraftInput): Promise<UpdateDraftResponse> {
  const response = await axiosClient.patch<UpdateDraftResponse>(
    `${V1}/orders/${encodeURIComponent(orderId)}`,
    input,
  )
  return response.data
}

export async function deleteDraft(orderId: string, expectedVersion: number): Promise<void> {
  await axiosClient.delete(`${V1}/orders/${encodeURIComponent(orderId)}`, {
    params: { expectedVersion },
  })
}

export async function restartDraft(orderId: string, expectedVersion: number): Promise<OrderSummary> {
  const response = await axiosClient.post<OrderSummary>(
    `${V1}/orders/${encodeURIComponent(orderId)}/restart`,
    { expectedVersion },
  )
  return response.data
}
