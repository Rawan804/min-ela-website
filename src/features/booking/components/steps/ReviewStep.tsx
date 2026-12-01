import { useBookingStore } from '../../../../app/store/useBookingStore'
import { useQuoteActions } from '../../hooks/useQuoteActions'
import type { ServiceId } from '../../types/booking.types'
import { buildSummary } from '../../utils/orderSummary'

export default function ReviewStep({ service }: { service: ServiceId }) {
  const data = useBookingStore((s) => s.data)
  const { quote, submit } = useQuoteActions(service)
  const rows = buildSummary(service, data)
  const done = quote.status === 'quoted' || quote.status === 'assessment' || quote.status === 'accepted'
  return (
    <div className="bk-stack bk-stack--lg">
      <dl className="bk-summary">
        {rows.map((r) => (<div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>))}
      </dl>
      {quote.status === 'error' && <p role="alert" className="bk-hint bk-hint--error">{quote.message}</p>}
      {done
        ? <p role="status" className="bk-hint">{quote.status === 'assessment' ? 'تم تسجيل طلب المعاينة.' : 'تم احتساب العرض في ملخص السعر.'} أي تعديل على التفاصيل يلغي العرض الحالي.</p>
        : <div className="bk-section__footer"><button type="button" className="bk-btn-coral bk-btn-action" disabled={quote.status === 'loading'} onClick={submit}>{quote.status === 'loading' ? 'جارٍ الاحتساب…' : 'تأكيد الطلب وعرض السعر'}</button></div>}
    </div>
  )
}
