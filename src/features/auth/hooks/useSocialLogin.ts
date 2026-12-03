import { SOCIAL_PROVIDERS, type SocialProvider } from '../config/social'
import { useNotice } from './useNotice'
import { useAuth } from './useAuth'

export function useSocialLogin(mode: 'login' | 'register') {
  const { notice, show } = useNotice()
  const auth = useAuth()
  const start = (provider: SocialProvider) => {
    const { label } = SOCIAL_PROVIDERS[provider]
    void auth.login(mode === 'register' ? '/register' : '/account', undefined, provider === 'google' ? 'google-oauth2' : 'apple').catch(() =>
      show(`تعذرت المتابعة عبر ${label}. تحقق من إعدادات اتصال Auth0.`))
  }
  return { start, notice }
}
