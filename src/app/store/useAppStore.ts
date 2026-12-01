import { create } from 'zustand'
export type ServiceId = 'boxes' | 'boxes-move' | 'furniture' | 'full'
interface State { token: string | null; service: ServiceId; boxCount: number
  setToken: (t: string | null) => void; setService: (s: ServiceId) => void; setBoxCount: (n: number) => void }
export const useAppStore = create<State>((set) => ({
  token: localStorage.getItem('token'), service: 'boxes', boxCount: 24,
  setToken: (token) => { if (token) localStorage.setItem('token', token); else localStorage.removeItem('token'); set({ token }) },
  setService: (service) => set({ service }), setBoxCount: (boxCount) => set({ boxCount }) }))
