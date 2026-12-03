import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import type { ReactNode } from 'react'
import { AuthProvider } from '../../features/auth/AuthProvider'
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } })
/** MotionConfig makes every animation respect the user's prefers-reduced-motion setting. */
export const Providers = ({ children }: { children: ReactNode }) =>
  <QueryClientProvider client={queryClient}><AuthProvider><MotionConfig reducedMotion="user">{children}</MotionConfig></AuthProvider></QueryClientProvider>
