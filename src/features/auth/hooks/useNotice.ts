import { useCallback, useEffect, useRef, useState } from 'react'

/** A short inline message that clears itself. */
export function useNotice(ms = 5000) {
  const [notice, setNotice] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const show = useCallback((message: string) => {
    setNotice(message); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setNotice(null), ms)
  }, [ms])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return { notice, show, clear: () => setNotice(null) }
}
