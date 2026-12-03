import { getErrorMessage } from '../../../shared/services/axiosError'

export const describeAuthError = (e: unknown): string =>
  e instanceof Error && e.message === 'AUTH0_CONFIGURATION_MISSING'
    ? 'أضف VITE_AUTH0_DOMAIN وVITE_AUTH0_CLIENT_ID وVITE_AUTH0_AUDIENCE إلى ملف البيئة.'
    : getErrorMessage(e)
