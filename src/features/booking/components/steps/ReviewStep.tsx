import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useBookingStore } from '../../../../app/store/useBookingStore'
import { useAuth } from '../../../auth/hooks/useAuth'
import type { DraftSession } from '../../../orders/hooks/useOrderDraftSession'
import { quoteIssuanceBlocker } from '../../../orders/utils/quoteSupport'
import { useQuoteActions } from '../../hooks/useQuoteActions'
import type { ServiceId } from '../../types/booking.types'
import { saveGuestBooking } from '../../utils/guestBooking'
import { buildSummary } from '../../utils/orderSummary'
import { toArabicDigits } from '../../utils/bookingSchedule'

export default function ReviewStep({ service, draft }: { service: ServiceId; draft?: DraftSession }) {
  const data = useBookingStore((s) => s.data)
  const confirmed = useBookingStore((s) => s.confirmed)
  const { quote, submit } = useQuoteActions(service, draft)
  const auth = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [checkoutError, setCheckoutError] = useState('')
  const rows = buildSummary(service, data)
  // تلميح مسبق لمن سجّل دخوله: لا حاجة لزر يعرف مسبقاً أن الباك لن يصدر له عرضاً آلياً.
  const blocker = auth.isAuthenticated ? quoteIssuanceBlocker(service, data) : null
  const infoMessage = blocker ?? (quote.status === 'unsupported' ? quote.message : null)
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
      <p role="note" className="bk-hint">يُحسب عرض السعر على الخادم بعد طلبه. طلب عرض السعر لا يعني تأكيد الحجز.</p>
      <dl className="bk-summary">
        {rows.map((r) => (<div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>))}
      </dl>
      {quote.status === 'error' && <p role="alert" className="bk-hint bk-hint--error">{quote.message}</p>}
      {checkoutError && <p role="alert" className="bk-hint bk-hint--error">{checkoutError}</p>}
      {infoMessage && <p role="status" className="bk-hint">{infoMessage}</p>}
      {quote.status === 'quoted' ? (
        <>
          <p role="status" className="bk-hint">صدر عرض السعر رقم {toArabicDigits(quote.quote.quoteNo)} لطلبك {quote.order.orderNumber}. لم يُؤكَّد أي حجز بعد.</p>
          <div className="bk-section__footer"><Link to={`/orders/${encodeURIComponent(quote.order.id)}`} className="bk-btn-navy bk-btn-action">متابعة الطلب وعرض التفاصيل</Link></div>
        </>
      ) : !blocker && (
        <div className="bk-section__footer"><button type="button" className="bk-btn-coral bk-btn-action" disabled={quote.status === 'loading' || (auth.isAuthenticated && !draft?.order)} onClick={() => void confirmOrder()}>{quote.status === 'loading' ? 'جارٍ طلب العرض…' : auth.isAuthenticated ? 'طلب عرض السعر' : 'تسجيل الدخول وطلب عرض السعر'}</button></div>
      )}
    </div>
  )
}
