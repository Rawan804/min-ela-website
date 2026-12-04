import { getErrorMessage } from '../../../shared/services/axiosError'

export const describeAuthError = (e: unknown): string =>
  e instanceof Error && e.message === 'AUTH0_CONFIGURATION_MISSING'
    ? 'تسجيل الدخول غير متاح حالياً. يرجى المحاولة لاحقاً.'
    : getErrorMessage(e)
