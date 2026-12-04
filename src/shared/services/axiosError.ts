import axios from 'axios'
export function getApiErrorCode(e: unknown): string | null {
  if (!axios.isAxiosError(e) || !e.response) return null
  const responseData: unknown = e.response.data
  if (typeof responseData !== 'object' || responseData === null || !('error' in responseData)) return null
  const apiError = responseData.error
  return typeof apiError === 'object' && apiError !== null && 'code' in apiError && typeof apiError.code === 'string'
    ? apiError.code
    : null
}

/** Arabic copy for the error codes the Swagger document names (ErrorResponseDto.error.code and per-operation responses). */
const API_ERROR_MESSAGES: Record<string, string> = {
  VALIDATION_ERROR: 'بعض البيانات المدخلة غير صحيحة. راجعها وحاول مرة أخرى.',
  RATE_LIMITED: 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.',
  PAYLOAD_TOO_LARGE: 'حجم البيانات المرسلة كبير جداً.',
  SOCIAL_CONTACT_STEP_UP_UNAVAILABLE: 'تعذّر إكمال التحقق من الهاتف لحسابك الاجتماعي. يجب على الخادم إتاحة مسار OTP لهذه الحسابات.',
  GOVERNORATE_NOT_FOUND: 'المحافظة غير موجودة.',
  AREA_NOT_FOUND: 'المنطقة غير موجودة.',
  ADDRESS_NOT_FOUND: 'العنوان غير موجود.',
  ADDRESS_IN_USE: 'لا يمكن حذف هذا العنوان لأنه مستخدم في طلب.',
  LOCATION_OUTSIDE_AREA: 'الموقع المحدد لا يقع ضمن المنطقة المختارة.',
  LOCATION_OUTSIDE_KNOWN_AREAS: 'الموقع المحدد خارج المناطق المعروفة لدينا.',
  LOCATION_AMBIGUOUS: 'تعذر تحديد منطقة هذا الموقع بدقة. اختر نقطة أقرب إلى المنطقة.',
}

/** Statuses documented in Swagger for the account / registration / address operations. */
const STATUS_MESSAGES: Record<number, string> = {
  400: 'طلب غير صالح',
  401: 'يرجى تسجيل الدخول',
  403: 'ليست لديك صلاحية',
  404: 'غير موجود',
  409: 'تعارض مع حالة الحساب أو عملية سابقة',
  413: 'حجم البيانات المرسلة كبير جداً',
  422: 'بيانات غير صحيحة',
  429: 'محاولات كثيرة، انتظر قليلاً ثم أعد المحاولة',
  500: 'خطأ في الخادم، حاول لاحقاً',
  502: 'تعذّر الاتصال بمزوّد الهوية، حاول لاحقاً',
  503: 'الخدمة غير متاحة مؤقتاً، حاول لاحقاً',
}

export function getErrorMessage(e: unknown): string {
  if (!axios.isAxiosError(e)) return 'حدث خطأ غير متوقع'
  if (!e.response) return 'تعذّر الاتصال بالخادم. تحقق من الإنترنت.'
  const code = getApiErrorCode(e)
  if (code && API_ERROR_MESSAGES[code]) return API_ERROR_MESSAGES[code]
  const responseData: unknown = e.response.data
  if (typeof responseData === 'object' && responseData !== null && 'error' in responseData) {
    const apiError = responseData.error
    if (typeof apiError === 'object' && apiError !== null && 'message' in apiError && typeof apiError.message === 'string') {
      return apiError.message
    }
  }
  return STATUS_MESSAGES[e.response.status] ?? 'حدث خطأ، حاول مرة أخرى'
}
