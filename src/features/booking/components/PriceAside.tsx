import { Link } from 'react-router-dom'
import { useBookingStore } from '../../../app/store/useBookingStore'
import { formatDateTime } from '../../orders/utils/orderLabels'
import { formatQuoteMoney } from '../../orders/utils/quoteFormat'
import { SERVICE_NAMES } from '../constants'
import type { BookingData, ServiceId } from '../types/booking.types'
import { toArabicDigits } from '../utils/bookingSchedule'

function subtitleFor(service: ServiceId, d: BookingData, serviceLabel: string) {
  if ((service === 'boxes' || service === 'boxes-move') && d.boxCount > 0) return `${serviceLabel} · ${toArabicDigits(d.boxCount)} صندوقًا`
  if (service === 'furniture' && d.sizeMode === 'known') return `${serviceLabel} · أعرف حجم نقلتي`
  if (service === 'furniture' && d.sizeMode === 'expert') return `${serviceLabel} · طلب موظف لتقدير الحجم`
  if (service === 'full' && d.selectedPackage) return `${d.selectedPackage.name}`
  return serviceLabel || SERVICE_NAMES[service]
}

/** "عرض سعرك" card. No price is shown until the user requests a quote and the server answers with one (amounts are shown exactly as returned). */
export default function PriceAside({ service, serviceLabel, supportedComponents }: { service: ServiceId; serviceLabel: string; supportedComponents: string[] }) {
  const data = useBookingStore((s) => s.data)
  const quote = useBookingStore((s) => s.quote)
  const storageLabel = data.storage.requested ? 'يُسعَّر منفصلًا' : 'غير مضاف'

  return (
    <aside className="bk-aside" aria-label="عرض السعر">
      <div className="bk-price">
        <h2 className="bk-price__title">عرض سعرك</h2>
        <p className="bk-price__sub">{subtitleFor(service, data, serviceLabel)}</p>
        <hr className="bk-rule" />
        {quote.status === 'quoted' ? (
          <>
            <dl className="bk-price__rows">
              {quote.quote.lines.map((l) => (<div key={l.id}><dt>{l.description}</dt><dd>{formatQuoteMoney(l.lineTotal, quote.quote.currencyCode)}</dd></div>))}
              <div><dt>التخزين المؤقت</dt><dd>{storageLabel}</dd></div>
            </dl>
            <hr className="bk-rule" />
            <p className="bk-price__label">إجمالي العرض</p>
            <p className="bk-price__total">{formatQuoteMoney(quote.quote.grandTotal, quote.quote.currencyCode)}</p>
            <p className="bk-price__note">الضريبة: {formatQuoteMoney(quote.quote.taxTotal, quote.quote.currencyCode)} · صالح حتى {formatDateTime(quote.quote.expiresAt)}</p>
            <Link to={`/orders/${encodeURIComponent(quote.order.id)}/quotes/${encodeURIComponent(quote.quote.id)}`} className="bk-btn-outline w-full">تفاصيل عرض السعر</Link>
            <p className="bk-price__note">العرض لا يؤكد حجزك، ويمكنك رفضه من صفحة تفاصيله دون إلغاء طلبك.</p>
          </>
        ) : (
          <p role="status" className="bk-price__empty">
            {quote.status === 'loading' && 'جارٍ طلب العرض من الخادم…'}
            {quote.status === 'unsupported' && quote.message}
            {quote.status === 'assessment' && 'تم تسجيل طلب المعاينة. يظهر السعر هنا بعد اعتماد المعاينة.'}
            {(quote.status === 'idle' || quote.status === 'error') && 'يظهر السعر هنا بعد إكمال البيانات وطلب عرض السعر.'}
          </p>
        )}
      </div>
      {supportedComponents.length > 0 && <div className="bk-info"><h3>مكونات الخدمة</h3><ul>{supportedComponents.map((item) => <li key={item}>{item}</li>)}</ul></div>}
    </aside>
  )
}
