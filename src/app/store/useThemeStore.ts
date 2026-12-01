import { create } from 'zustand'

export type Theme = 'light' | 'dark'
const KEY = 'theme'

function readInitial(): Theme {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch { /* storage unavailable */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const apply = (theme: Theme) => { document.documentElement.setAttribute('data-theme', theme) }

interface ThemeState { theme: Theme; toggle: () => void }

const initial = readInitial()
apply(initial) // runs at import time, before first paint of React content

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: initial,
  toggle: () => {
    const next: Theme = get().theme === 'dark' ? 'light' : 'dark'
    apply(next)
    try { localStorage.setItem(KEY, next) } catch { /* ignore */ }
    set({ theme: next })
  },
}))
