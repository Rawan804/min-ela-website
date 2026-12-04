import { useSearchParams } from 'react-router-dom'
import { SOCIAL_PROVIDERS, type SocialProvider } from '../config/social'
import { useNotice } from './useNotice'
import { useAuth } from './useAuth'
import { getSafeReturnTo } from '../utils/returnTo'

export function useSocialLogin(mode: 'login' | 'register') {
  const { notice, show } = useNotice()
  const auth = useAuth()
  const [searchParams] = useSearchParams()
  const returnTo = getSafeReturnTo(searchParams)
  const start = (provider: SocialProvider) => {
    const { label } = SOCIAL_PROVIDERS[provider]
    const callbackPath = mode === 'register' ? `/register?returnTo=${encodeURIComponent(returnTo)}` : returnTo
    void auth.login(callbackPath, undefined, provider === 'google' ? 'google-oauth2' : 'apple').catch(() =>
      show(`تعذرت المتابعة عبر ${label}. تحقق من إعدادات اتصال Auth0.`))
  }
  return { start, notice }
}
