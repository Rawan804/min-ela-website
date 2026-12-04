import { useBookingStore } from '../../../app/store/useBookingStore'
import { SERVICE_NAMES } from '../constants'
import { useQuoteActions } from '../hooks/useQuoteActions'
import type { BookingData, ServiceId } from '../types/booking.types'
import { formatMoney, toArabicDigits } from '../utils/bookingSchedule'

function subtitleFor(service: ServiceId, d: BookingData, serviceLabel: string) {
  if ((service === 'boxes' || service === 'boxes-move') && d.boxCount > 0) return `${serviceLabel} · ${toArabicDigits(d.boxCount)} صندوقًا`
  if (service === 'furniture' && d.sizeMode === 'known') return `${serviceLabel} · أعرف حجم نقلتي`
  if (service === 'furniture' && d.sizeMode === 'expert') return `${serviceLabel} · طلب موظف لتقدير الحجم`
  if (service === 'full' && d.selectedPackage) return `${d.selectedPackage.name}`
  return serviceLabel || SERVICE_NAMES[service]
}

/** "عرض سعرك" card. No price is shown until the user confirms the order and the server answers with a quote. */
export default function PriceAside({ service, serviceLabel, supportedComponents }: { service: ServiceId; serviceLabel: string; supportedComponents: string[] }) {
  const data = useBookingStore((s) => s.data)
  const { quote, accept, reject } = useQuoteActions(service)
  const storageLabel = data.storage.requested ? 'يُسعَّر منفصلًا' : 'غير مضاف'

  return (
    <aside className="bk-aside" aria-label="عرض السعر">
      <div className="bk-price">
        <h2 className="bk-price__title">عرض سعرك</h2>
        <p className="bk-price__sub">{subtitleFor(service, data, serviceLabel)}</p>
        <p role="note" className="bk-price__note">محاكاة محلية فقط: التوفر والأسعار والطلبات هنا تجريبية وغير محفوظة في Backend.</p>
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
            {quote.status === 'accepted' && `تم قبول العرض محلياً في المحاكاة. الرقم التجريبي: ${quote.confirmation.orderNumber}`}
            {quote.status === 'rejected' && 'تم رفض العرض. عدّل التفاصيل أو اطلب عرضًا جديدًا.'}
            {quote.status === 'unsupported' && quote.message}
            {(quote.status === 'idle' || quote.status === 'error') && 'يظهر السعر هنا بعد إكمال البيانات وتأكيد الطلب.'}
          </p>
        )}
      </div>
      {supportedComponents.length > 0 && <div className="bk-info"><h3>مكونات الخدمة</h3><ul>{supportedComponents.map((item) => <li key={item}>{item}</li>)}</ul></div>}
    </aside>
  )
}
