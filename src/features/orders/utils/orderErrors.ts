import axios from 'axios'
/** العملية التي فشلت: نفس الخطأ (مثلاً 404) معناه مختلف حسب العملية. */
export type OrderOperation =
  | 'list' | 'start' | 'load' | 'save' | 'delete' | 'restart'
  | 'details' | 'timeline' | 'quote-request' | 'quote-list' | 'quote-details' | 'quote-reject'
  | 'quote-accept' | 'assessment-request' | 'box-calculator'

/** ما الذي يجب أن تفعله الواجهة بعد الخطأ. */
export type OrderErrorAction = 'none' | 'retry' | 'refresh' | 'login'

export interface OrderErrorInfo {
  message: string
  action: OrderErrorAction
  status?: number
  code?: string
}

interface ApiErrorBody {
  error?: { code?: string; message?: string; details?: unknown[] }
}

/** رسائل حسب كود الباك (الأولوية الأولى). أضيفي بقية الأكواد من API_ERROR_CODES.md */
const BY_CODE: Record<string, { message: string; action: OrderErrorAction }> = {
  ORDER_VERSION_CONFLICT: {
    message: 'تم تحديث هذه المسودة من نافذة أو جهاز آخر. سنعرض لك آخر نسخة محفوظة.',
    action: 'refresh',
  },
  INVALID_IDEMPOTENCY_KEY: {
    message: 'حدث خطأ تقني أثناء إرسال الطلب. حاول مرة أخرى.',
    action: 'retry',
  },
  // Swagger (POST /quotes، 503): سياسة التسعير الإنتاجية غير مهيأة.
  // Swagger (POST /accept): العرض تغيّر أو لم يعد صالحاً للقبول؛ لا نقبل مبلغاً قديماً.
  QUOTE_REQUEST_CHANGED: {
    message: 'تغيّر هذا العرض بعد عرضه عليك، لذلك لم يُؤكَّد الطلب. راجع العرض المحدَّث ثم أعد المحاولة.',
    action: 'refresh',
  },
  QUOTE_NOT_ACCEPTABLE: {
    message: 'لم يعد هذا العرض قابلاً للقبول (منتهي الصلاحية أو غير فعّال). لم يُؤكَّد الطلب.',
    action: 'refresh',
  },
  // Swagger (POST /box-calculator/estimate): الحاسبة لخدمتي الصناديق فقط.
  BOX_CALCULATOR_NOT_APPLICABLE: {
    message: 'حاسبة الصناديق غير متاحة لهذه الخدمة. أدخل عدد الصناديق يدوياً.',
    action: 'none',
  },
  QUOTE_POLICY_NOT_CONFIGURED: {
    message: 'خدمة التسعير غير جاهزة حالياً، ولم يُصدر أي عرض. حاول لاحقاً.',
    action: 'none',
  },
}

/** معاني الأخطاء الخاصة بالتفاصيل والـ Timeline وعروض الأسعار (حسب أكواد الحالة في Swagger). null = استخدم الرسائل العامة. */
function quoteByStatus(status: number | undefined, op: OrderOperation): { message: string; action: OrderErrorAction } | null {
  switch (op) {
    case 'details':
    case 'timeline':
    case 'quote-list':
    case 'quote-details':
      if (status === 404) return { message: op === 'quote-details' ? 'لم نعثر على هذا العرض أو هذا الطلب.' : 'لم نعثر على هذا الطلب. ربما لم يعد متاحاً في حسابك.', action: 'none' }
      return null
    case 'quote-request':
      if (status === 404) return { message: 'لم نعثر على هذا الطلب. ربما لم يعد متاحاً في حسابك.', action: 'none' }
      // 409: تغيّرت نسخة الطلب أو جرى إصدار عرض بالتزامن؛ نعيد قراءة الطلب ولا نعتبر شيئاً قد تم.
      if (status === 409) return { message: 'تغيّر الطلب قبل إصدار العرض. حدّثنا بياناته، راجعها ثم اطلب عرض السعر مجدداً.', action: 'refresh' }
      // 422: الطلب غير جاهز أو الخدمة غير مدعومة للإصدار الآلي أو مدخلات الحساب غير صالحة.
      if (status === 422) return { message: 'تعذّر إصدار عرض السعر لهذا الطلب: إما أن بياناته غير مكتملة، أو أن هذه الخدمة لا يصدر لها عرض آلي حالياً. لم يُصدر أي عرض.', action: 'none' }
      if (status === 503) return { message: 'خدمة التسعير غير متاحة مؤقتاً، ولم يُصدر أي عرض. حاول لاحقاً.', action: 'retry' }
      return null
    case 'quote-accept':
      if (status === 404) return { message: 'لم نعثر على هذا العرض أو هذا الطلب.', action: 'refresh' }
      if (status === 409) return { message: 'تعذّر تأكيد الطلب: ربما تغيّر العرض أو انتهت صلاحيته أو تغيّرت نسخة الطلب. لم يُؤكَّد شيء، وسنعرض لك آخر حالة.', action: 'refresh' }
      if (status === 422) return { message: 'تعذّر تأكيد الطلب بحسب شروط الخدمة. لم يُؤكَّد أي حجز.', action: 'none' }
      if (status === 503) return { message: 'الخدمة غير متاحة مؤقتاً، ولم يُؤكَّد أي حجز. حاول لاحقاً.', action: 'retry' }
      return null
    case 'assessment-request':
      if (status === 404) return { message: 'لم نعثر على هذا الطلب. ربما لم يعد متاحاً في حسابك.', action: 'none' }
      if (status === 409) return { message: 'تغيّر الطلب قبل إرسال طلب المعاينة. حدّثنا بياناته ثم أعد المحاولة. لم يُسجَّل طلب المعاينة.', action: 'refresh' }
      if (status === 422) return { message: 'تعذّر طلب المعاينة لهذا الطلب: بياناته غير مكتملة أو لا تدعم الخدمة المعاينة. لم يُسجَّل طلب المعاينة.', action: 'none' }
      if (status === 503) return { message: 'الخدمة غير متاحة مؤقتاً. لم يُسجَّل طلب المعاينة، حاول لاحقاً.', action: 'retry' }
      return null
    case 'box-calculator':
      if (status === 422) return { message: 'تعذّر تقدير العدد بهذه المدخلات أو لهذه الخدمة. أدخل العدد يدوياً.', action: 'none' }
      return { message: 'الحاسبة غير متاحة من الخادم حالياً. أدخل العدد يدوياً.', action: 'none' }
    case 'quote-reject':
      if (status === 404) return { message: 'لم نعثر على هذا العرض أو هذا الطلب.', action: 'refresh' }
      // 409: نسخة طلب قديمة أو عرض منتهي الصلاحية أو لم يعد فعّالاً.
      if (status === 409) return { message: 'تعذّر رفض العرض: ربما تغيّر الطلب أو انتهت صلاحية العرض أو لم يعد فعّالاً. سنعرض لك آخر حالة.', action: 'refresh' }
      return null
    default:
      return null
  }
}

/** رسائل احتياطية حسب (الحالة + العملية). لا نعرض رسائل الباك الإنجليزية للزبون أبداً. */
function byStatus(status: number | undefined, op: OrderOperation): { message: string; action: OrderErrorAction } {
  switch (status) {
    case 400:
      return { message: 'بعض المعلومات المُدخلة غير صحيحة. راجعها وحاول مجدداً.', action: 'none' }
    case 401:
      return { message: 'انتهت جلسة الدخول. سجّل الدخول من جديد للمتابعة، وسنحتفظ بمسودتك.', action: 'login' }
    case 403:
      return { message: 'هذا الحساب غير مخوّل بإنشاء الطلبات أو إدارتها. تأكد أنك مسجّل بحساب عميل.', action: 'none' }
    case 404:
      if (op === 'start') return { message: 'هذه الخدمة غير متاحة حالياً. اختر خدمة أخرى أو حاول لاحقاً.', action: 'none' }
      return { message: 'لم نعثر على هذه المسودة. ربما حُذفت أو لم تعد متاحة.', action: 'refresh' }
    case 409:
      if (op === 'start') return { message: 'هذه الخدمة غير متاحة لإنشاء طلبات جديدة حالياً. حاول لاحقاً.', action: 'none' }
      if (op === 'delete') return { message: 'تعذّر حذف المسودة لأن حالتها تغيّرت. حدّث القائمة وحاول مجدداً.', action: 'refresh' }
      if (op === 'restart') return { message: 'تعذّرت إعادة البدء لأن حالة المسودة تغيّرت. حدّث القائمة وحاول مجدداً.', action: 'refresh' }
      return { message: 'تغيّرت حالة هذا الطلب. سنعرض لك آخر نسخة محفوظة.', action: 'refresh' }
    case 422:
      return { message: 'بعض المعلومات لا تناسب شروط هذه الخدمة، لذلك لم نحفظ هذا التعديل. راجع الحقول المطلوبة.', action: 'none' }
    default:
      return status && status >= 500
        ? { message: 'حدث خطأ في الخادم. حاول بعد قليل.', action: 'retry' }
        : { message: 'تعذّر الاتصال بالخادم. تحقق من الإنترنت وحاول مجدداً.', action: 'retry' }
  }
}

export function orderErrorInfo(reason: unknown, op: OrderOperation): OrderErrorInfo {
  if (axios.isAxiosError<ApiErrorBody>(reason)) {
    const status = reason.response?.status
    const code = reason.response?.data?.error?.code
    const specific = quoteByStatus(status, op)
    const byCode = code ? BY_CODE[code] : undefined
    // رسالة ORDER_VERSION_CONFLICT مكتوبة للمسودة؛ في عمليات التفاصيل والعروض نستخدم رسالة العملية نفسها.
    const mapped = code === 'ORDER_VERSION_CONFLICT' && specific ? specific : byCode ?? specific ?? byStatus(status, op)
    return { ...mapped, status, code }
  }
  // أخطاء من كودنا نحن (مثل "المسودة لا تخص الخدمة") رسائلها مكتوبة بالعربي أصلاً
  if (reason instanceof Error && reason.message) return { message: reason.message, action: 'none' }
  return { message: 'حدث خطأ غير متوقع. حاول مرة أخرى.', action: 'retry' }
}