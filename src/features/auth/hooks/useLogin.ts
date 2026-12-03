import { useMutation } from '@tanstack/react-query'
import { env } from '../../../app/config/env'
import { useAuth } from './useAuth'
import { describeAuthError } from '../utils/authErrors'

export function useLogin() {
  const auth = useAuth()
  const mutation = useMutation({
    mutationFn: (email: string) => auth.login('/account', email, env.auth0DatabaseConnection),
  })
  return {
    login: mutation.mutate,
    isPending: mutation.isPending || !auth.isReady,
    errorMessage: mutation.isError ? describeAuthError(mutation.error) : auth.configurationError,
  }
}
