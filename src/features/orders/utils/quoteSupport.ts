import type { BookingData, ServiceId } from '../../booking/types/booking.types'

/**
 * Swagger (POST /v1/orders/{orderId}/quotes): الإصدار التلقائي مدعوم حالياً فقط لنقل الأثاث (Furniture Moving)
 * بنمط رحلة واحدة، دون إضافات، و`inspectionRequested: false` في المسودة (أي "أعرف حجم نقلتي").
 * هذا تلميح لتجنّب طلب معروف الفشل؛ الباك يبقى المرجع (422 عند عدم الدعم) والواجهة تعرض ردّه.
 * يُرجع رسالة عربية إن كان الإصدار الآلي غير مدعوم، وإلا null.
 */
export function quoteIssuanceBlocker(service: ServiceId, data: BookingData): string | null {
  if (service !== 'furniture') return 'إصدار عرض السعر الآلي غير متاح حالياً لهذه الخدمة. تبقى مسودتك محفوظة في حسابك.'
  if (data.sizeMode !== 'known') return 'عرض السعر الآلي متاح حالياً عند معرفتك حجم النقلة فقط (دون طلب معاينة). تبقى مسودتك محفوظة في حسابك.'
  return null
}
