import { useBookingStore } from '../../../app/store/useBookingStore'
import type { DraftSession } from '../../orders/hooks/useOrderDraftSession'
import { useRequestAssessment, useRequestQuote } from '../../orders/hooks/useOrderQuotes'
import { orderErrorInfo } from '../../orders/utils/orderErrors'
import type { QuoteState, ServiceId } from '../types/booking.types'

/**
 * طلب عرض السعر من الباك الحقيقي: حفظ آخر بيانات المسودة (للحصول على أحدث نسخة) ثم
 * POST /v1/orders/{orderId}/quotes بـ expectedVersion فقط. الباك هو من يحسب ويحفظ؛ لا أسعار من الواجهة.
 * مسار المعاينة (نقل الأثاث مع طلب تقدير النقلات): بعد حفظ المسودة بـ inspectionRequested=true وwindows.moving نستدعي
 * POST /v1/orders/{orderId}/assessment-request ولا نطلب عرضاً يدوياً؛ العرض النهائي يُقرأ لاحقاً من GET quotes.
 * قبول العرض ورفضه يتمان من صفحة تفاصيل العرض.
 */
export function useQuoteActions(service: ServiceId, draft?: DraftSession) {
  const data = useBookingStore((s) => s.data)
  const quote = useBookingStore((s) => s.quote)
  const setQuote = useBookingStore((s) => s.setQuote)
  const requestQuote = useRequestQuote()
  const requestAssessment = useRequestAssessment()
  const set = (q: QuoteState) => setQuote(q)

  const submit = async () => {
    if (!draft?.order) return set({ status: 'error', message: 'لم يتم تجهيز مسودة الطلب بعد. أعد تحميل الصفحة وحاول مرة أخرى.' })
    set({ status: 'loading' })
    try {
      // لا نرسل Mutation بنسخة قديمة: نحفظ ما في الشاشة أولاً فنحصل على النسخة الحالية للمسودة.
      const saved = await draft.saveStep('review')
      if (service === 'furniture' && data.sizeMode === 'expert') {
        const assessed = await requestAssessment.mutateAsync({
          orderId: saved.order.id,
          expectedVersion: saved.order.version,
        })
        return set({ status: 'assessment', order: { id: assessed.id, orderNumber: assessed.orderNumber, version: assessed.version, status: assessed.status } })
      }
      const { quote: issued, order } = await requestQuote.mutateAsync({ orderId: saved.order.id, expectedVersion: saved.order.version })
      set({
        status: 'quoted',
        quote: issued,
        // النسخة الجديدة للطلب هي baseOrderVersion؛ والحالة من إعادة جلب التفاصيل (AWAITING_APPROVAL بحسب Swagger إن فشلت إعادة الجلب).
        order: {
          id: issued.orderId,
          orderNumber: order?.orderNumber ?? saved.order.orderNumber,
          version: issued.baseOrderVersion,
          status: order?.status ?? 'AWAITING_APPROVAL',
        },
      })
    } catch (reason) {
      const info = orderErrorInfo(reason, service === 'furniture' && data.sizeMode === 'expert' ? 'assessment-request' : 'quote-request')
      // 409: نعيد قراءة الطلب وإصداره الحالي قبل عرض السبب (resume يعيد تهيئة الشاشة من الباك).
      if (info.action === 'refresh') await draft.resume()
      set({ status: 'error', message: info.message })
    }
  }

  return { quote, submit }
}
