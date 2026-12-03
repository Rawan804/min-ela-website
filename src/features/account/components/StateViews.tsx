import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { ApiError } from '../api/apiError'

export function EmptyState({ title, message, action }: { title: string; message?: string; action?: { to: string; label: string } | ReactNode }) {
  const cta = action && typeof action === 'object' && 'to' in action
    ? <Link to={action.to} className="acc-btn acc-btn--navy">{action.label}</Link>
    : (action as ReactNode)
  return (
    <section className="acc-card acc-state" aria-live="polite">
      <h2 className="acc-state__title">{title}</h2>
      {message && <p className="acc-state__text">{message}</p>}
      {cta}
    </section>
  )
}

export function ErrorState({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  const signedOut = error.status === 401
  return (
    <section className="acc-card acc-state" role="alert">
      <h2 className="acc-state__title">{signedOut ? 'يلزم تسجيل الدخول' : 'تعذّر تحميل بيانات حسابك'}</h2>
      <p className="acc-state__text">{signedOut ? 'سجّل الدخول لعرض طلباتك وعروضك ومستنداتك.' : error.message}</p>
      <div className="acc-state__actions">
        {signedOut ? <Link to="/login" className="acc-btn acc-btn--navy">تسجيل دخول</Link> : <button type="button" className="acc-btn acc-btn--navy" onClick={onRetry}>إعادة المحاولة</button>}
      </div>
    </section>
  )
}

/** Loading placeholder that keeps the page geometry (header, 4 stats, tabs, one card). */
export function AccountSkeleton() {
  return (
    <div className="acc-skeleton" aria-busy="true" aria-label="جارٍ تحميل بيانات حسابك">
      <div className="acc-stats">{[0, 1, 2, 3].map((i) => <div key={i} className="acc-skel acc-skel--stat" />)}</div>
      <div className="acc-skel acc-skel--tabs" />
      <div className="acc-skel acc-skel--card" />
    </div>
  )
}
