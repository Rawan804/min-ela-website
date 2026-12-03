import { useMutation } from '@tanstack/react-query'
import { useAuth } from './useAuth'
import { describeAuthError } from '../utils/authErrors'

export function useRegister() {
  const auth = useAuth()
  const mutation = useMutation({ mutationFn: () => auth.signUp() })
  return {
    register: () => mutation.mutate(),
    isPending: mutation.isPending || !auth.isReady,
    errorMessage: mutation.isError ? describeAuthError(mutation.error) : auth.configurationError,
  }
}
