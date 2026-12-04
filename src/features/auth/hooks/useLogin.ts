import { useMutation } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { env } from '../../../app/config/env'
import { useAuth } from './useAuth'
import { describeAuthError } from '../utils/authErrors'
import { getSafeReturnTo } from '../utils/returnTo'

export function useLogin() {
  const auth = useAuth()
  const [searchParams] = useSearchParams()
  const returnTo = getSafeReturnTo(searchParams)
  const mutation = useMutation({
    mutationFn: (email: string) => auth.login(returnTo, email, env.auth0DatabaseConnection),
  })
  return {
    login: mutation.mutate,
    isPending: mutation.isPending || !auth.isReady,
    errorMessage: mutation.isError ? describeAuthError(mutation.error) : auth.configurationError,
  }
}
