import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../../../shared/services/axiosError'
import { useAuth } from '../hooks/useAuth'

export default function AuthCallbackPage() {
  const { completeCallback } = useAuth()
  const navigate = useNavigate()
  const started = useRef(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (started.current) return
    started.current = true
    completeCallback()
      .then((returnTo) => navigate(returnTo, { replace: true }))
      .catch((reason: unknown) => setError(getErrorMessage(reason)))
  }, [completeCallback, navigate])

  return (
    <main className="grid min-h-screen place-items-center bg-cream p-6" dir="rtl">
      <section className="card w-full max-w-lg text-center">
        <h1 className="text-xl font-extrabold">تأكيد تسجيل الدخول</h1>
        {error ? <p role="alert" className="mt-3 text-coral">{error}</p> : <p role="status" className="mt-3">جارٍ إكمال تسجيل الدخول بأمان…</p>}
      </section>
    </main>
  )
}
