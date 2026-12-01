import { Link } from 'react-router-dom'
import { useBookingStore } from '../../../app/store/useBookingStore'
import { SERVICE_NAMES } from '../constants'
import QuoteDetails from '../components/QuoteDetails'
import QuoteAside from '../components/QuoteAside'
export default function QuotePage() {
  const service = useBookingStore((s) => s.service)
  const boxCount = useBookingStore((s) => s.boxCount)
  const boxSchedule = useBookingStore((s) => s.boxSchedule)
  const origin = useBookingStore((s) => s.origin)
  const destination = useBookingStore((s) => s.destination)
  const temporaryStorageRequested = useBookingStore((s) => s.temporaryStorageRequested)

  return <div className="page-shell">
    <p className="page-crumbs">الطلب والخدمات / مراجعة الطلب</p><h1 className="page-title">ملخص طلبك</h1><p className="page-lead">راجع التفاصيل؛ السعر والتوفر يحتاجان مراجعة الفريق.</p>
    <div className="page-block grid gap-5 lg:grid-cols-[2fr_1fr]">
      <QuoteDetails
        serviceName={SERVICE_NAMES[service]}
        boxCount={boxCount}
        boxSchedule={boxSchedule}
        origin={origin}
        destination={destination}
        temporaryStorageRequested={temporaryStorageRequested}
      />
      <QuoteAside />
    </div>
    <div className="mt-4 rounded-2xl border border-sand bg-white/70 p-4 text-sm leading-6 text-navy/75">
      هذا ملخص محلي فقط؛ لا ينشئ طلباً ولا يؤكد سعراً أو حجزاً. إرسال الطلب يتطلب ربط API وتسجيل الدخول.
    </div>
    <div className="mt-4 flex flex-wrap items-center gap-6">
      <button className="btn-coral" type="button" disabled title="يتطلب ربط واجهة الطلبات وتسجيل الدخول">
        إرسال طلب عرض السعر غير متاح حالياً
      </button>
      <Link to={service === 'boxes' ? '/details' : '/book'} className="font-bold">
        تعديل تفاصيل الطلب
      </Link>
    </div>
  </div>
}
