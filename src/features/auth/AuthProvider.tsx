import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { env } from '../../app/config/env'
import { useAuthStore } from '../../app/store/useAuthStore'
import { beginAuth0Login, completeAuth0Callback, isAuth0Configured, logoutFromAuth0, restoreAuth0Session } from './auth0Client'

interface AuthContextValue {
  isReady: boolean
  configurationError: string | null
  startLogin: (returnTo?: string, loginHint?: string, connection?: string) => Promise<void>
  startSignUp: (returnTo?: string) => Promise<void>
  reauthenticate: () => Promise<void>
  completeCallback: () => Promise<string>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const setToken = useAuthStore((state) => state.setToken)
  const queryClient = useQueryClient()
  const [isReady, setIsReady] = useState(false)
  const [configurationError, setConfigurationError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const initialize = async () => {
      if (!isAuth0Configured()) {
        setConfigurationError('أضف إعدادات Auth0 المطلوبة إلى ملف البيئة لتفعيل تسجيل الدخول.')
        setIsReady(true)
        return
      }
      if (window.location.pathname === '/auth/callback') {
        setIsReady(true)
        return
      }
      try {
        await restoreAuth0Session()
      } catch (error) {
        setToken(null)
        setConfigurationError(error instanceof Error ? error.message : 'تعذرت استعادة جلسة تسجيل الدخول.')
      } finally {
        if (active) setIsReady(true)
      }
    }
    void initialize()
    return () => { active = false }
  }, [setToken])

  const value = useMemo<AuthContextValue>(() => ({
    isReady,
    configurationError,
    startLogin: (returnTo = '/account', loginHint, connection) =>
      beginAuth0Login({ returnTo, loginHint, connection }),
    startSignUp: (returnTo = '/register') => beginAuth0Login({ returnTo, signUp: true }),
    reauthenticate: () => beginAuth0Login({
      returnTo: '/account',
      maxAge: 0,
      connection: env.auth0DatabaseConnection,
    }),
    completeCallback: completeAuth0Callback,
    logout: async () => {
      queryClient.clear()
      await logoutFromAuth0()
    },
  }), [configurationError, isReady, queryClient])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthProvider() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('AuthProvider is missing')
  return value
}
