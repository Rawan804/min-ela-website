import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'

type Tone = 'success' | 'error'
interface Toast { id: number; tone: Tone; message: string }
interface Feedback { success: (message: string) => void; error: (message: string) => void }

const FeedbackContext = createContext<Feedback>({ success: () => undefined, error: () => undefined })
export const useFeedback = () => useContext(FeedbackContext)

/** Success/error toasts for account operations. Announced politely to screen readers. */
export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const next = useRef(0)
  const push = useCallback((tone: Tone, message: string) => {
    const id = (next.current += 1)
    setToasts((list) => [...list.slice(-2), { id, tone, message }])
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 5000)
  }, [])
  const value = useMemo<Feedback>(() => ({ success: (m) => push('success', m), error: (m) => push('error', m) }), [push])

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <div className="acc-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`acc-toast acc-toast--${t.tone}`}>
            <span aria-hidden="true">{t.tone === 'success' ? '✓' : '!'}</span>
            <span>{t.message}</span>
            <button type="button" onClick={() => setToasts((l) => l.filter((x) => x.id !== t.id))} aria-label="إغلاق">×</button>
          </div>
        ))}
      </div>
    </FeedbackContext.Provider>
  )
}
