import { useNavigate } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { useBookingStore } from '../../../app/store/useBookingStore'
import BookingSteps from '../components/BookingSteps'
import BookingAside from '../components/BookingAside'
import ServicePicker from '../components/ServicePicker'
export default function BookingPage() {
  const navigate = useNavigate(); const service = useBookingStore((s) => s.service); const setService = useBookingStore((s) => s.setService)
  return <div className="page-shell">
    <div className="flex flex-wrap items-center justify-between gap-4"><h1 className="page-title">احجز نقلتك بخطوات بسيطة</h1><span className="flex items-center gap-2 text-sm"><Clock size={16} />دقائق قليلة، ويكون جاهز</span></div>
    <BookingSteps />
    <div className="page-block grid gap-5 lg:grid-cols-[2.2fr_1fr]">
      <ServicePicker
        selected={service}
        onSelect={(id) => { setService(id); navigate(`/book/${id}`) }}
        onNext={() => navigate(`/book/${service}`)}
      />
      <BookingAside />
    </div>
  </div>
}
