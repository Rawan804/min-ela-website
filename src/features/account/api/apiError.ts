import axios from 'axios'

/** Error shape from spec 9.2: `{ error: { code, message, details }, requestId }`. */
export class ApiError extends Error {
  constructor(public code: string, message: string, public status = 400, public details?: Record<string, unknown>) {
    super(message)
    this.name = 'ApiError'
  }
}

export function toApiError(e: unknown): ApiError {
  if (e instanceof ApiError) return e
  if (axios.isAxiosError(e)) {
    if (!e.response) return new ApiError('NETWORK_ERROR', 'تعذّر الاتصال بالخادم. تحقق من الإنترنت.', 0)
    const body = e.response.data as { error?: { code?: string; message?: string; details?: Record<string, unknown> } } | undefined
    return new ApiError(body?.error?.code ?? 'INTERNAL_ERROR', body?.error?.message ?? 'حدث خطأ، حاول مرة أخرى', e.response.status, body?.error?.details)
  }
  return new ApiError('INTERNAL_ERROR', 'حدث خطأ غير متوقع')
}

const MESSAGES: Record<string, string> = {
  ORDER_VERSION_CONFLICT: 'تغيّر الطلب قبل إتمام العملية. حدّثنا البيانات، راجعها ثم أعد المحاولة.',
  QUOTE_STALE: 'تغيّر هذا العرض. راجع التفاصيل المحدّثة ثم قرّر من جديد.',
  QUOTE_EXPIRED: 'انتهت صلاحية هذا العرض.',
  INVALID_STATE_TRANSITION: 'هذه العملية غير متاحة في الحالة الحالية للطلب.',
  RESOURCE_UNAVAILABLE: 'الموعد المختار لم يعد متاحاً. اختر موعداً آخر.',
  RATE_LIMITED: 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.',
  FORBIDDEN: 'ليست لديك صلاحية لتنفيذ هذه العملية.',
  AUTH_REQUIRED: 'يرجى تسجيل الدخول للمتابعة.',
  NETWORK_ERROR: 'تعذّر الاتصال بالخادم. تحقق من الإنترنت.',
  NOT_SUPPORTED_BY_BACKEND: 'هذه العملية غير متاحة حالياً.',
}

/** Customer-safe Arabic message for any error thrown by the account API. */
export const describeError = (e: unknown): string => {
  const err = toApiError(e)
  return MESSAGES[err.code] ?? (err.status >= 500 ? 'خطأ في الخادم، حاول لاحقاً.' : err.message)
}

/** 409s mean the screen is stale: refresh data instead of trusting the optimistic view. */
export const isConflict = (e: unknown) => toApiError(e).status === 409
