import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useBookingStore } from '../../../../app/store/useBookingStore'
import { useAuth } from '../../../auth/hooks/useAuth'
import { useQuoteActions } from '../../hooks/useQuoteActions'
import type { ServiceId } from '../../types/booking.types'
import { saveGuestBooking } from '../../utils/guestBooking'
import { buildSummary } from '../../utils/orderSummary'

export default function ReviewStep({ service }: { service: ServiceId }) {
  const data = useBookingStore((s) => s.data)
  const confirmed = useBookingStore((s) => s.confirmed)
  const { quote, submit } = useQuoteActions(service)
  const auth = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [checkoutError, setCheckoutError] = useState('')
  const rows = buildSummary(service, data)
  const done = quote.status === 'quoted' || quote.status === 'assessment' || quote.status === 'accepted' || quote.status === 'unsupported'
  const confirmOrder = async () => {
    if (!auth.isAuthenticated) {
      try {
        saveGuestBooking({ service, data, confirmed })
        const returnTo = `${location.pathname}${location.search}`
        navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`)
      } catch {
        setCheckoutError('تعذر حفظ تفاصيل طلبك. حاول مرة أخرى قبل تسجيل الدخول.')
      }
      return
    }
    setCheckoutError('')
    await submit()
  }
  return (
    <div className="bk-stack bk-stack--lg">
      <p role="note" className="bk-hint">هذه محاكاة محلية؛ تأكيد الطلب أو قبول العرض لا ينشئ عملية حقيقية على Backend.</p>
      <dl className="bk-summary">
        {rows.map((r) => (<div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>))}
      </dl>
      {quote.status === 'error' && <p role="alert" className="bk-hint bk-hint--error">{quote.message}</p>}
      {checkoutError && <p role="alert" className="bk-hint bk-hint--error">{checkoutError}</p>}
      {quote.status === 'unsupported' && <p role="status" className="bk-hint">{quote.message}</p>}
      {done
        ? quote.status !== 'unsupported' && <p role="status" className="bk-hint">{quote.status === 'assessment' ? 'سُجل طلب المعاينة محلياً ضمن المحاكاة.' : 'حُسب العرض محلياً ضمن المحاكاة.'} أي تعديل على التفاصيل يلغي العرض الحالي.</p>
        : <div className="bk-section__footer"><button type="button" className="bk-btn-coral bk-btn-action" disabled={quote.status === 'loading'} onClick={() => void confirmOrder()}>{quote.status === 'loading' ? 'جارٍ الاحتساب…' : auth.isAuthenticated ? 'تأكيد الطلب وعرض السعر' : 'تسجيل الدخول وتأكيد الطلب'}</button></div>}
    </div>
  )
}
