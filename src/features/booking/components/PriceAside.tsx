import { useBookingStore } from '../../../app/store/useBookingStore'
import { SERVICE_NAMES } from '../constants'
import { SERVICE_CONTENT } from '../content'
import { useQuoteActions } from '../hooks/useQuoteActions'
import type { BookingData, ServiceId } from '../types/booking.types'
import { formatMoney, toArabicDigits } from '../utils/bookingSchedule'

function subtitleFor(service: ServiceId, d: BookingData) {
  if ((service === 'boxes' || service === 'boxes-move') && d.boxCount > 0) return `${SERVICE_NAMES[service]} · ${toArabicDigits(d.boxCount)} صندوقًا`
  if (service === 'furniture' && d.sizeMode === 'known') return `نقل الأثاث · ${toArabicDigits(d.tripCount)} نقلات بالشاحنة`
  if (service === 'full' && d.selectedPackage) return `${d.selectedPackage.name}`
  return SERVICE_NAMES[service]
}

/** "عرض سعرك" card. No price is shown until the user confirms the order and the server answers with a quote. */
export default function PriceAside({ service }: { service: ServiceId }) {
  const data = useBookingStore((s) => s.data)
  const { quote, accept, reject } = useQuoteActions(service)
  const info = SERVICE_CONTENT[service].info
  const storageLabel = data.storage.requested ? 'يُسعَّر منفصلًا' : 'غير مضاف'

  return (
    <aside className="bk-aside" aria-label="عرض السعر">
      <div className="bk-price">
        <h2 className="bk-price__title">عرض سعرك</h2>
        <p className="bk-price__sub">{subtitleFor(service, data)}</p>
        <hr className="bk-rule" />
        {quote.status === 'quoted' ? (
          <>
            <dl className="bk-price__rows">
              {quote.quote.lines.filter((l) => l.lineType !== 'DEPOSIT').map((l) => (<div key={l.id}><dt>{l.description}</dt><dd>{formatMoney(l.lineTotal)}</dd></div>))}
              <div><dt>التخزين المؤقت</dt><dd>{storageLabel}</dd></div>
            </dl>
            <hr className="bk-rule" />
            <p className="bk-price__label">إجمالي الخدمة التقديري</p>
            <p className="bk-price__total">{formatMoney(quote.quote.serviceTotal)}</p>
            {Number(quote.quote.depositTotal) > 0 && <p className="bk-price__note">ضمان صناديق مسترد: {formatMoney(quote.quote.depositTotal)}</p>}
            <button type="button" className="bk-btn-coral w-full" onClick={accept}>قبول عرض السعر</button>
            <button type="button" className="bk-btn-outline w-full" onClick={reject}>رفض العرض وطلب بديل</button>
            <p className="bk-price__note">الأسعار توضيحية، يتأكد السعر بعد مراجعة التفاصيل. رفض العرض لا يلغي طلبك.</p>
          </>
        ) : (
          <p role="status" className="bk-price__empty">
            {quote.status === 'loading' && 'جارٍ احتساب العرض…'}
            {quote.status === 'assessment' && quote.message}
            {quote.status === 'accepted' && `تم قبول العرض وتأكيد طلبك. رقم الطلب: ${quote.confirmation.orderNumber}`}
            {quote.status === 'rejected' && 'تم رفض العرض. عدّل التفاصيل أو اطلب عرضًا جديدًا.'}
            {(quote.status === 'idle' || quote.status === 'error') && 'يظهر السعر هنا بعد إكمال البيانات وتأكيد الطلب.'}
          </p>
        )}
      </div>
      {info && (<div className="bk-info"><h3>{info.title}</h3><p>{info.body}</p></div>)}
    </aside>
  )
}
