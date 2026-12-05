import axios from 'axios'
import { useQuery } from '@tanstack/react-query'
import { fetchOrderDetails, fetchOrderTimeline } from '../api/ordersApi'
import type { OrderStatus } from '../types/order.types'
import { latestTimelineStatusEvent } from '../utils/orderLabels'
import { orderKeys } from './useOrders'

/** لا نعيد المحاولة على أخطاء العميل (404/403...): النتيجة لن تتغير. */
export const retryUnlessClientError = (failureCount: number, error: unknown) => {
  if (axios.isAxiosError(error) && error.response && error.response.status < 500) return false
  return failureCount < 1
}

/** تفاصيل طلب واحد. النتيجة union: استخدم isDraftDetails / isOrderDetails قبل قراءة حقول خاصة بأحد الشكلين. */
/** إيقاف المتابعة التلقائية: المسودة لا تتغير من الخادم، والعرض بانتظار قرار العميل، والحالات النهائية لا تتغير. */
const NO_POLL_STATUSES: OrderStatus[] = ['DRAFT', 'AWAITING_APPROVAL', 'CLOSED', 'CANCELLED']
/** 3-5 ثوانٍ حسب Swagger (المعاينة وتتبع الطلب). */
export const ORDER_POLL_MS = 4000

export function useOrderDetails(orderId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: orderKeys.details(orderId ?? ''),
    queryFn: () => fetchOrderDetails(orderId as string),
    enabled: enabled && Boolean(orderId),
    retry: retryUnlessClientError,
    // الحالة تأتي من الباك فقط: نعيد الجلب دورياً بدل أي مؤقّت وهمي، ونتوقف عند عدم الحاجة.
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status && !NO_POLL_STATUSES.includes(status) ? ORDER_POLL_MS : false
    },
  })
}

/** أحداث الطلب مرتبة زمنياً من الباك (ORDER_CREATED / STATUS_CHANGED / STORAGE_COMPLETED). */
export function useOrderTimeline(orderId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: orderKeys.timeline(orderId ?? ''),
    queryFn: () => fetchOrderTimeline(orderId as string),
    enabled: enabled && Boolean(orderId),
    retry: retryUnlessClientError,
    // نتابع حتى CLOSED أو CANCELLED فقط؛ COMPLETED ليست نهاية لأن الطلب ينتقل بعدها إلى CLOSED.
    refetchInterval: (query) => {
      const latestStatus = latestTimelineStatusEvent(query.state.data ?? [])?.status
      return latestStatus === 'CLOSED' || latestStatus === 'CANCELLED' ? false : ORDER_POLL_MS
    },
  })
}
