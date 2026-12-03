import axios, { type InternalAxiosRequestConfig } from 'axios'
import { env } from '../../app/config/env'
import { useAuthStore } from '../../app/store/useAuthStore'
import { getApiAccessToken, refreshApiAccessToken } from '../../features/auth/auth0Client'

export const axiosClient = axios.create({ baseURL: env.apiUrl?.replace(/\/+$/, ''), headers: { 'Content-Type': 'application/json' } })

type RetryableConfig = InternalAxiosRequestConfig & { _authRetried?: boolean }

axiosClient.interceptors.request.use(async (config) => {
  if (!env.apiUrl) throw new Error('VITE_API_URL is not configured')
  // Only signed-in users carry a bearer token; public catalog / location endpoints work without one.
  if (useAuthStore.getState().token) {
    try {
      // The Auth0 SDK returns the cached API access token and renews it (refresh token) once it expires.
      config.headers.Authorization = `Bearer ${await getApiAccessToken()}`
    } catch (error) {
      // The session can no longer produce an access token: drop the stale token so the UI shows the signed-out state.
      useAuthStore.getState().setToken(null)
      throw error
    }
  }
  return config
})

axiosClient.interceptors.response.use((response) => response, async (error: unknown) => {
  if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) return Promise.reject(error)
  const config = error.config as RetryableConfig
  // Swagger: 401 = "API access token is missing, invalid or expired". Renew once, then give up and sign out locally.
  if (!config._authRetried && useAuthStore.getState().token) {
    config._authRetried = true
    try {
      config.headers.Authorization = `Bearer ${await refreshApiAccessToken()}`
      return await axiosClient.request(config)
    } catch (retryError) {
      if (!axios.isAxiosError(retryError) || retryError.response?.status === 401) useAuthStore.getState().setToken(null)
      return Promise.reject(retryError)
    }
  }
  useAuthStore.getState().setToken(null)
  return Promise.reject(error)
})
