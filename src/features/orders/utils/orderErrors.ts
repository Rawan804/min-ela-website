import axios from 'axios'
import { missingFieldLabels } from '../orders/utils/draftFieldLabels'
/** العملية التي فشلت: نفس الخطأ (مثلاً 404) معناه مختلف حسب العملية. */
export type OrderOperation = 'list' | 'start' | 'load' | 'save' | 'delete' | 'restart'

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
    const mapped = (code && BY_CODE[code]) || byStatus(status, op)
    return { ...mapped, status, code }
  }
  // أخطاء من كودنا نحن (مثل "المسودة لا تخص الخدمة") رسائلها مكتوبة بالعربي أصلاً
  if (reason instanceof Error && reason.message) return { message: reason.message, action: 'none' }
  return { message: 'حدث خطأ غير متوقع. حاول مرة أخرى.', action: 'retry' }
}