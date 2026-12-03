import { useNavigate } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { useBookingStore } from '../../../app/store/useBookingStore'
import BookingSteps from '../components/BookingSteps'
import BookingAside from '../components/BookingAside'
import ServicePicker from '../components/ServicePicker'
import { useServices } from '../../catalog/hooks/useCatalog'
import { SERVICE_OPTIONS } from '../constants'
import { serviceIdFromSlug } from '../constants'
import type { ServiceOptionData } from '../types/booking.types'
export default function BookingPage() {
  const navigate = useNavigate(); const service = useBookingStore((s) => s.service); const setService = useBookingStore((s) => s.setService)
  const services = useServices()
  const options: ServiceOptionData[] = (services.data ?? []).flatMap((item) => {
    const id = serviceIdFromSlug(item.slug)
    const visual = SERVICE_OPTIONS.find((option) => option.id === id)
    return id && visual ? [{ ...visual, title: item.nameAr, description: item.description }] : []
  })
  return <div className="page-shell">
    <div className="flex flex-wrap items-center justify-between gap-4"><h1 className="page-title">احجز نقلتك بخطوات بسيطة</h1><span className="flex items-center gap-2 text-sm"><Clock size={16} />دقائق قليلة، ويكون جاهز</span></div>
    <BookingSteps />
    <div className="page-block grid gap-5 lg:grid-cols-[2.2fr_1fr]">
      <ServicePicker
        options={options}
        selected={service}
        onSelect={(id) => { setService(id); navigate(`/book/${id}`) }}
        onNext={() => navigate(`/book/${service}`)}
      />
      {services.isPending && <p role="status" className="card">جارٍ تحميل الخدمات المتاحة…</p>}
      {services.isError && <p role="alert" className="card text-coral">تعذر تحميل الخدمات من الخادم. <button type="button" className="underline" onClick={() => void services.refetch()}>إعادة المحاولة</button></p>}
      {services.isSuccess && options.length === 0 && <p role="status" className="card">لا توجد خدمات منشورة ومتاحة حالياً.</p>}
      <BookingAside />
    </div>
  </div>
}
