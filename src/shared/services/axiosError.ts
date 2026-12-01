import axios from 'axios'
export function getErrorMessage(e: unknown): string {
  if (!axios.isAxiosError(e)) return 'حدث خطأ غير متوقع'
  if (!e.response) return 'تعذّر الاتصال بالخادم. تحقق من الإنترنت.'
  const m: Record<number, string> = { 400: 'طلب غير صالح', 401: 'يرجى تسجيل الدخول', 403: 'ليست لديك صلاحية', 404: 'غير موجود', 422: 'بيانات غير صحيحة', 500: 'خطأ في الخادم، حاول لاحقاً' }
  return m[e.response.status] ?? 'حدث خطأ، حاول مرة أخرى'
}
