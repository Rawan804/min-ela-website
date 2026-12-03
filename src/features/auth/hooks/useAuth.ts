import { useAuthStore } from '../../../app/store/useAuthStore'
import { useAuthProvider } from '../AuthProvider'
export function useAuth() {
  const token = useAuthStore((s) => s.token); const setToken = useAuthStore((s) => s.setToken)
  const provider = useAuthProvider()
  return {
    isAuthenticated: Boolean(token),
    isReady: provider.isReady,
    configurationError: provider.configurationError,
    login: provider.startLogin,
    signUp: provider.startSignUp,
    reauthenticate: provider.reauthenticate,
    completeCallback: provider.completeCallback,
    logout: async () => { setToken(null); await provider.logout() },
  }
}
