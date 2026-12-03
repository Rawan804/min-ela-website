import { useBookingStore } from '../../../../app/store/useBookingStore'
import { useQuoteActions } from '../../hooks/useQuoteActions'
import type { ServiceId } from '../../types/booking.types'
import { buildSummary } from '../../utils/orderSummary'

export default function ReviewStep({ service }: { service: ServiceId }) {
  const data = useBookingStore((s) => s.data)
  const { quote, submit } = useQuoteActions(service)
  const rows = buildSummary(service, data)
  const done = quote.status === 'quoted' || quote.status === 'assessment' || quote.status === 'accepted' || quote.status === 'unsupported'
  return (
    <div className="bk-stack bk-stack--lg">
      <p role="note" className="bk-hint">هذه محاكاة محلية؛ تأكيد الطلب أو قبول العرض لا ينشئ عملية حقيقية على Backend.</p>
      <dl className="bk-summary">
        {rows.map((r) => (<div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>))}
      </dl>
      {quote.status === 'error' && <p role="alert" className="bk-hint bk-hint--error">{quote.message}</p>}
      {quote.status === 'unsupported' && <p role="status" className="bk-hint">{quote.message}</p>}
      {done
        ? quote.status !== 'unsupported' && <p role="status" className="bk-hint">{quote.status === 'assessment' ? 'سُجل طلب المعاينة محلياً ضمن المحاكاة.' : 'حُسب العرض محلياً ضمن المحاكاة.'} أي تعديل على التفاصيل يلغي العرض الحالي.</p>
        : <div className="bk-section__footer"><button type="button" className="bk-btn-coral bk-btn-action" disabled={quote.status === 'loading'} onClick={submit}>{quote.status === 'loading' ? 'جارٍ الاحتساب…' : 'تأكيد الطلب وعرض السعر'}</button></div>}
    </div>
  )
}
