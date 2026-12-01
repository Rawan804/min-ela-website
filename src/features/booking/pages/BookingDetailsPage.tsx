import { Navigate } from 'react-router-dom'
import { useBookingStore } from '../../../app/store/useBookingStore'
import BookingDetailsForm from '../components/BookingDetailsForm'
import BookingProgressAside from '../components/BookingProgressAside'

export default function BookingDetailsPage() {
  const service = useBookingStore((state) => state.service)

  if (service !== 'boxes') return <Navigate to="/book" replace />

  return (
    <div className="page-shell" dir="rtl">
      <p className="page-crumbs">الرئيسية / الطلب والخدمات / تفاصيل الخدمة</p>
      <h1 className="page-title">خطّط نقلك بطريقتك</h1>
      <p className="page-lead">
        أدخل احتياجك الفعلي، وسنراجع التوفر والتفاصيل قبل اعتماد عرض السعر.
      </p>

      <div className="page-block grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,0.8fr)]">
        <BookingDetailsForm />
        <BookingProgressAside />
      </div>
    </div>
  )
}
