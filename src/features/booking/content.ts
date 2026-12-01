import type { ServiceId } from './types/booking.types'

export interface ServiceContent { crumb: string; title: string; lead: string; info: { title: string; body: string } | null }

/** Page copy per service (taken from the Figma frames; boxes-move copy is new and needs design sign-off). */
export const SERVICE_CONTENT: Record<ServiceId, ServiceContent> = {
  boxes: { crumb: 'تأجير صناديق', title: 'صناديق مرتّبة… ونقلة أهدأ.', lead: 'استأجر صناديق متينة قابلة لإعادة الاستخدام. نوصّلها إلى بابك ونسترجعها بعد انتهاء المدة.',
    info: { title: 'معك من أول صندوق', body: 'صناديق قابلة للتكديس، ومحتويات منظمة. الضمان مسترد بعد إعادة الصناديق بحالة سليمة.' } },
  'boxes-move': { crumb: 'صناديق + نقل', title: 'صناديقك ونقلتك… علينا.', lead: 'نوصّل الصناديق إلى بابك، ثم ننقل أغراضك من مكانك الحالي إلى مكانك الجديد.',
    info: { title: 'نقلة بلا تعب', body: 'صناديق قابلة لإعادة الاستخدام ونقل بعناية. الضمان مسترد بعد إعادة الصناديق بحالة سليمة.' } },
  furniture: { crumb: 'نقل الأثاث', title: 'نقل أثاثك… بالعناية التي يستحقها.', lead: 'يشمل التحميل والنقل والتنزيل فقط. لا يشمل الفك أو التركيب أو التعبئة والتغليف.',
    info: { title: 'نقل واضح، بدون مفاجآت', body: 'تحتاج مساعدة في تقدير الحجم؟ احجز معاينة مجانية قبل اعتماد العرض النهائي.' } },
  full: { crumb: 'النقل الكامل', title: 'من أول صندوق… إلى آخر تفصيلة.', lead: 'اختر باقتك، وأضف تفاصيل عقارك. فريق واحد يتولى التعبئة والفك والنقل والتركيب.', info: null },
}
