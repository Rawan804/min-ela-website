import axios from 'axios'
import { useQuery } from '@tanstack/react-query'
import { fetchOrderDetails, fetchOrderTimeline } from '../api/ordersApi'
import { orderKeys } from './useOrders'

/** لا نعيد المحاولة على أخطاء العميل (404/403...): النتيجة لن تتغير. */
export const retryUnlessClientError = (failureCount: number, error: unknown) => {
  if (axios.isAxiosError(error) && error.response && error.response.status < 500) return false
  return failureCount < 1
}

/** تفاصيل طلب واحد. النتيجة union: استخدم isDraftDetails / isOrderDetails قبل قراءة حقول خاصة بأحد الشكلين. */
export function useOrderDetails(orderId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: orderKeys.details(orderId ?? ''),
    queryFn: () => fetchOrderDetails(orderId as string),
    enabled: enabled && Boolean(orderId),
    retry: retryUnlessClientError,
  })
}

/** أحداث الطلب مرتبة زمنياً من الباك (ORDER_CREATED / STATUS_CHANGED / STORAGE_COMPLETED). */
export function useOrderTimeline(orderId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: orderKeys.timeline(orderId ?? ''),
    queryFn: () => fetchOrderTimeline(orderId as string),
    enabled: enabled && Boolean(orderId),
    retry: retryUnlessClientError,
  })
}
