import type { FaqEntry } from './types/about.types'

/** The question opened by default, as shown in the Figma frame. */
export const DEFAULT_OPEN_FAQ_ID = 'storage'

/**
 * Static page content. Only the "storage" answer comes from the Figma frame.
 * The other answers are drafts and need the product owner's approval.
 */
export const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: 'choose-service',
    question: 'كيف أختار الخدمة الأنسب لاحتياجاتي؟',
    answer: 'اختر بين صناديق فقط، أو صناديق مع نقل وتغليف، أو نقل الأثاث فقط، أو النقل الكامل، حسب ما تحتاج أن نتولاه عنك.',
  },
  {
    id: 'box-count',
    question: 'كيف أعرف عدد الصناديق التي أحتاجها؟',
    answer: 'يعتمد العدد على كمية أغراضك. تحدده أثناء الحجز، وتُراجع تفاصيل طلبك قبل اعتماده.',
  },
  {
    id: 'boxes-only',
    question: 'هل يمكنني استئجار الصناديق دون حجز خدمة نقل؟',
    answer: 'نعم، اختر خدمة «صناديق فقط»، ونوصل الصناديق إلى بابك ثم نسترجعها.',
  },
  {
    id: 'storage',
    question: 'ماذا لو احتجت إلى تخزين أغراضي لفترة مؤقتة؟',
    answer: 'يمكنك إضافة خدمة التخزين المؤقت إلى طلبك، وتحديد مدة التخزين المطلوبة أثناء الحجز.',
  },
  {
    id: 'final-cost',
    question: 'متى أعرف التكلفة النهائية لطلبي؟',
    answer: 'يصلك السعر النهائي لاعتماده بعد مراجعة التفاصيل، والمعاينة عند الحاجة.',
  },
  {
    id: 'tracking',
    question: 'كيف أتابع طلبي وأعرف مراحل تنفيذه؟',
    answer: 'من صفحة «طلباتي» تتابع الحالة: المراجعة والجدولة، تجهيز الصناديق، التنفيذ، ثم استرجاع الصناديق وفحصها.',
  },
]
