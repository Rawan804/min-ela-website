import { useRef } from 'react'
import axios from 'axios'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  acceptOrderQuote, fetchOrderDetails, fetchOrderQuote, fetchOrderQuotes, newIdempotencyKey, rejectOrderQuote, requestOrderAssessment, requestOrderQuote,
} from '../api/ordersApi'
import type { AssessmentRequestInput, OrderDetailsResult } from '../types/order.types'
import type { Quote, QuotesQuery } from '../types/quote.types'
import { retryUnlessClientError } from './useOrderDetails'
import { orderKeys } from './useOrders'

/** قائمة عروض الطلب (Array مباشرة، الأحدث أولاً، وقد تكون فارغة). */
export function useOrderQuotes(orderId: string | undefined, query: QuotesQuery = {}, enabled = true) {
  return useQuery({
    queryKey: orderKeys.quotesList(orderId ?? '', query),
    queryFn: () => fetchOrderQuotes(orderId as string, query),
    enabled: enabled && Boolean(orderId),
    retry: retryUnlessClientError,
  })
}

/** تفاصيل عرض واحد (grandTotal / lines / taxTotal / currencyCode / expiresAt / allowedActions). */
export function useOrderQuote(orderId: string | undefined, quoteId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: orderKeys.quote(orderId ?? '', quoteId ?? ''),
    queryFn: () => fetchOrderQuote(orderId as string, quoteId as string),
    enabled: enabled && Boolean(orderId) && Boolean(quoteId),
    retry: retryUnlessClientError,
  })
}

/** النتيجة غير معروفة (انقطاع شبكة أو خطأ خادم عام): قد يكون الطلب نُفّذ، فنعيد المحاولة بنفس مفتاح Idempotency. */
const isOutcomeUnknown = (error: unknown) =>
  axios.isAxiosError(error) && (!error.response || [500, 502, 504].includes(error.response.status))

export interface RequestQuoteResult {
  quote: Quote
  /** تفاصيل الطلب بعد الإصدار (إعادة جلب)، أو null إن فشلت إعادة الجلب رغم نجاح الإصدار. */
  order: OrderDetailsResult | null
}

/**
 * POST /v1/orders/{orderId}/quotes.
 * - يرسل expectedVersion فقط، مع Idempotency-Key فريد لكل عملية جديدة.
 * - يحتفظ بنفس المفتاح فقط عند إعادة محاولة نفس العملية بعد فشل نتيجته غير معروفة.
 * - عند النجاح يعيد جلب تفاصيل الطلب (انتقل من DRAFT إلى AWAITING_APPROVAL) ويحدّث الكاش المرتبط.
 */
export function useRequestQuote() {
  const client = useQueryClient()
  const pendingKey = useRef<{ orderId: string; expectedVersion: number; key: string } | null>(null)

  return useMutation({
    mutationFn: async ({ orderId, expectedVersion }: { orderId: string; expectedVersion: number }): Promise<RequestQuoteResult> => {
      const current = pendingKey.current
      const key = current && current.orderId === orderId && current.expectedVersion === expectedVersion ? current.key : newIdempotencyKey()
      pendingKey.current = { orderId, expectedVersion, key }
      const quote = await requestOrderQuote(orderId, expectedVersion, key)
      pendingKey.current = null
      let order: OrderDetailsResult | null = null
      try {
        order = await fetchOrderDetails(orderId)
        client.setQueryData(orderKeys.details(orderId), order)
      } catch {
        // الإصدار نجح؛ فشل إعادة الجلب لا يُلغيه. تُحدَّث الشاشات المرتبطة عبر invalidate أدناه.
      }
      return { quote, order }
    },
    onSuccess: ({ quote }, { orderId }) => {
      client.setQueryData(orderKeys.quote(orderId, quote.id), quote)
      void client.invalidateQueries({ queryKey: orderKeys.quotes(orderId) })
      void client.invalidateQueries({ queryKey: orderKeys.timeline(orderId) })
      void client.invalidateQueries({ queryKey: orderKeys.details(orderId) })
      void client.invalidateQueries({ queryKey: ['orders', 'list'] })
    },
    onError: (error, { orderId }) => {
      // أي فشل مؤكد (مثل 409/422/503) يعني عملية جديدة في المحاولة القادمة بمفتاح جديد.
      if (!isOutcomeUnknown(error)) pendingKey.current = null
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        void client.invalidateQueries({ queryKey: orderKeys.details(orderId) })
        void client.invalidateQueries({ queryKey: orderKeys.quotes(orderId) })
      }
    },
  })
}

/**
 * POST /v1/orders/{orderId}/quotes/{quoteId}/reject.
 * الرفض يغيّر حالة العرض فقط: لا يلغي الطلب ولا يزيد نسخته ولا يؤكد حجزاً.
 */
export function useRejectQuote() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ orderId, quoteId, expectedVersion, reason }: { orderId: string; quoteId: string; expectedVersion: number; reason?: string }) =>
      rejectOrderQuote(orderId, quoteId, { expectedVersion, ...(reason ? { reason } : {}) }),
    onSuccess: (quote, { orderId }) => {
      client.setQueryData(orderKeys.quote(orderId, quote.id), quote)
      void client.invalidateQueries({ queryKey: orderKeys.quotes(orderId) })
    },
    onError: (error, { orderId }) => {
      // 404/409: الشاشة قديمة (نسخة الطلب أو حالة العرض تغيّرت) فنعيد القراءة بدل الاعتماد على ما نعرضه.
      if (axios.isAxiosError(error) && (error.response?.status === 409 || error.response?.status === 404)) {
        void client.invalidateQueries({ queryKey: orderKeys.quotes(orderId) })
        void client.invalidateQueries({ queryKey: orderKeys.details(orderId) })
      }
    },
  })
}

/**
 * POST /v1/orders/{orderId}/quotes/{quoteId}/accept.
 * - consent=true صريح، وexpectedVersion الحالية، وrequestHash من العرض نفسه (لا يُولَّد في الواجهة).
 * - Idempotency-Key جديد لكل عملية قبول؛ نفس المفتاح فقط عند إعادة محاولة نفس العملية بعد نتيجة غير معروفة.
 * - لا نعتبر الطلب مؤكداً إلا بعد نجاح الاستجابة (OrderConfirmationDto).
 */
export function useAcceptQuote() {
  const client = useQueryClient()
  const pendingKey = useRef<{ orderId: string; quoteId: string; expectedVersion: number; key: string } | null>(null)

  return useMutation({
    mutationFn: ({ orderId, quoteId, expectedVersion, requestHash }: { orderId: string; quoteId: string; expectedVersion: number; requestHash: string }) => {
      const current = pendingKey.current
      const key = current && current.orderId === orderId && current.quoteId === quoteId && current.expectedVersion === expectedVersion ? current.key : newIdempotencyKey()
      pendingKey.current = { orderId, quoteId, expectedVersion, key }
      return acceptOrderQuote(orderId, quoteId, { expectedVersion, requestHash, consent: true }, key)
    },
    onSuccess: (_confirmation, { orderId }) => {
      pendingKey.current = null
      void client.invalidateQueries({ queryKey: orderKeys.details(orderId) })
      void client.invalidateQueries({ queryKey: orderKeys.quotes(orderId) })
      void client.invalidateQueries({ queryKey: orderKeys.timeline(orderId) })
      void client.invalidateQueries({ queryKey: ['orders', 'list'] })
    },
    onError: (error, { orderId }) => {
      if (!isOutcomeUnknown(error)) pendingKey.current = null
      // 404/409: النسخة أو العرض تغيّر؛ نعيد القراءة ولا نكرر الطلب بنسخة قديمة.
      if (axios.isAxiosError(error) && (error.response?.status === 409 || error.response?.status === 404)) {
        void client.invalidateQueries({ queryKey: orderKeys.quotes(orderId) })
        void client.invalidateQueries({ queryKey: orderKeys.details(orderId) })
      }
    },
  })
}

/** POST /v1/orders/{orderId}/assessment-request (CUS-024): بعد حفظ المسودة بـ inspectionRequested=true. لا يصدر عرضاً. */
export function useRequestAssessment() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ orderId, ...input }: { orderId: string } & AssessmentRequestInput) => requestOrderAssessment(orderId, input),
    onSuccess: (order, { orderId }) => {
      client.setQueryData(orderKeys.details(orderId), order)
      void client.invalidateQueries({ queryKey: orderKeys.timeline(orderId) })
      void client.invalidateQueries({ queryKey: ['orders', 'list'] })
    },
    onError: (error, { orderId }) => {
      if (axios.isAxiosError(error) && error.response?.status === 409) void client.invalidateQueries({ queryKey: orderKeys.details(orderId) })
    },
  })
}
