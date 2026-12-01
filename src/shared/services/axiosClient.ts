import axios from 'axios'
import { env } from '../../app/config/env'
import { useAuthStore } from '../../app/store/useAuthStore'
export const axiosClient = axios.create({ baseURL: env.apiUrl, headers: { 'Content-Type': 'application/json' } })
axiosClient.interceptors.request.use((config) => { const token = useAuthStore.getState().token; if (token) config.headers.Authorization = `Bearer ${token}`; return config })
axiosClient.interceptors.response.use((r) => r, (error) => { if (error.response?.status === 401) useAuthStore.getState().setToken(null); return Promise.reject(error) })
