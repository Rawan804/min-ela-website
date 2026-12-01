import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Clock3, MapPin, PackageCheck, ShieldCheck } from 'lucide-react'
import { useBookingStore } from '../../../app/store/useBookingStore'
import { SERVICE_OPTIONS } from '../constants'
import type { ServiceId } from '../types/booking.types'

const isServiceId = (value: string | undefined): value is ServiceId =>
  value === 'boxes' || value === 'boxes-move' || value === 'furniture' || value === 'full'

export default function ServicePage() {
  const { serviceId } = useParams()
  const navigate = useNavigate()
  const setService = useBookingStore((state) => state.setService)
  const setBoxCount = useBookingStore((state) => state.setBoxCount)
  const setOrigin = useBookingStore((state) => state.setOrigin)
  const setDestination = useBookingStore((state) => state.setDestination)
  const boxCount = useBookingStore((state) => state.boxCount)
  const origin = useBookingStore((state) => state.origin)
  const destination = useBookingStore((state) => state.destination)
  const [quantity, setQuantity] = useState(String(Math.max(boxCount, 1)))
  const [originText, setOriginText] = useState('')
  const [destinationText, setDestinationText] = useState('')

  useEffect(() => {
    if (isServiceId(serviceId)) setService(serviceId)
  }, [serviceId, setService])

  if (!isServiceId(serviceId)) {
    return <NavigateToHome />
  }

  const option = SERVICE_OPTIONS.find((item) => item.id === serviceId)!
  const isBoxes = serviceId === 'boxes'
  const isFurniture = serviceId === 'furniture'

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setBoxCount(isBoxes ? Number(quantity) : 0)
    if (originText) setOrigin({ formattedAddress: originText })
    if (destinationText) setDestination({ formattedAddress: destinationText })
    navigate(isBoxes ? '/details' : '/quote')
  }

  return (
    <div className="page-shell" dir="rtl">
      <p className="page-crumbs">الرئيسية / خدماتنا / {option.title}</p>
      <h1 className="page-title">{isBoxes ? 'صناديق مرتبة... ونقلة أهدأ.' : isFurniture ? 'نقل أثاثك بعناية تستحقها.' : option.title}</h1>
      <p className="page-lead">
        {isBoxes ? 'استأجر صناديق مرنة ومتينة، وبنوصّلها لبابك.' : isFurniture ? 'نحمل وننقل ونرتب قطعك بكل عناية واهتمام.' : 'اختر احتياجاتك وسنراجع التوفر ونجهز عرضاً مناسباً لك.'}
      </p>

      <div className="page-block grid gap-5 lg:grid-cols-[1fr_2.2fr]">
        <aside className="card h-fit">
          <h2 className="text-xl font-extrabold">عرض سعرك</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between rounded-xl bg-cream px-4 py-3"><dt>الخدمة</dt><dd className="font-bold">{option.title}</dd></div>
            {isBoxes && <div className="flex justify-between rounded-xl bg-cream px-4 py-3"><dt>عدد الصناديق</dt><dd className="font-bold">{quantity || '—'}</dd></div>}
            <div className="flex justify-between rounded-xl bg-cream px-4 py-3"><dt>التسعير</dt><dd className="font-bold text-coral">يحتاج مراجعة</dd></div>
          </dl>
          <button type="submit" form="service-request-form" className="btn-coral mt-5 w-full">
            عرض ملخص الطلب <ArrowLeft size={16} />
          </button>
          <p className="mt-3 text-xs leading-5 text-navy/60">لا يتضمن عرضاً نهائياً أو حجزاً. يُؤكد السعر والتوفر بعد المراجعة.</p>
        </aside>

        <div className="space-y-5">
          <form id="service-request-form" onSubmit={submit} className="card">
            {isBoxes ? (
              <>
                <h2 className="text-xl font-extrabold">1. كم صندوقاً تحتاج؟</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <div><label className="mb-2 block text-sm font-bold" htmlFor="boxQuantity">عدد الصناديق</label>
                    <input id="boxQuantity" className="field" type="number" min="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} required />
                  </div>
                  <div className="flex items-end"><button type="button" className="btn-light w-full sm:w-auto" onClick={() => setQuantity('10')}>عرض عداد الحجم</button></div>
                </div>
                <div className="mt-4 grid gap-3 rounded-2xl bg-cream p-4 sm:grid-cols-3">
                  {['توصيل واسترجاع', 'قابلة لإعادة الاستخدام', 'متينة ونظيفة'].map((text) => <span key={text} className="flex items-center gap-2 text-xs font-bold"><PackageCheck size={16} className="text-coral" />{text}</span>)}
                </div>
              </>
            ) : (
              <>
                <h2 className="text-xl font-extrabold">1. حدد احتياجك</h2>
                <p className="mt-2 text-sm leading-6 text-navy/65">{isFurniture ? 'اختر تفاصيل القطع وأعدادها لاحقاً في ملخص الطلب.' : 'سنستخدم بياناتك لتنظيم التوصيل والتغليف والنقل.'}</p>
              </>
            )}

            <h2 className="mt-7 text-xl font-extrabold">2. أين ونمتى؟</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <label className="text-sm font-bold">عنوان الانطلاق
                <span className="relative mt-2 block"><MapPin className="absolute right-3 top-3.5 text-coral" size={16} /><input className="field pr-10" value={originText || origin?.formattedAddress || ''} onChange={(event) => setOriginText(event.target.value)} placeholder="المنطقة، اسم الشارع..." required /></span>
              </label>
              <label className="text-sm font-bold">عنوان الوجهة
                <span className="relative mt-2 block"><MapPin className="absolute right-3 top-3.5 text-teal" size={16} /><input className="field pr-10" value={destinationText || destination?.formattedAddress || ''} onChange={(event) => setDestinationText(event.target.value)} placeholder="المنطقة، اسم الشارع..." required /></span>
              </label>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <label className="text-sm font-bold">موعد الخدمة
                <span className="relative mt-2 block"><Clock3 className="absolute right-3 top-3.5 text-navy/50" size={16} /><input className="field pr-10" type="date" required /></span>
              </label>
              <label className="text-sm font-bold">الوقت المناسب
                <select className="field mt-2"><option>صباحاً 8:00 - 12:00</option><option>ظهراً 12:00 - 4:00</option><option>مساءً 4:00 - 8:00</option></select>
              </label>
            </div>
          </form>

          <section className="card">
            <h2 className="text-xl font-extrabold">ماذا تتضمن الخدمة؟</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(isBoxes
                ? ['توصيل الصناديق في الموعد', 'استلام الصناديق بعد الانتهاء', 'محتوى كل صندوق عبر QR', 'ضمان مسترد للصناديق']
                : isFurniture
                  ? ['فحص قطع الأثاث', 'تحميل وتغليف احترافي', 'نقل آمن إلى الوجهة', 'تسليم وتنزيل القطع']
                  : ['تجهيز صناديقك وتغليفها', 'فك وترتيب حسب الاحتياج', 'نقل ومتابعة حتى التسليم', 'استرجاع الصناديق إن وجدت']
              ).map((text) => <div key={text} className="flex items-center gap-2 rounded-xl bg-cream px-4 py-3 text-sm"><Check size={16} className="text-coral" />{text}</div>)}
            </div>
          </section>

          <section className="card flex flex-col gap-3 sm:flex-row sm:items-center">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-cream text-coral"><ShieldCheck /></span>
            <div><h2 className="text-lg font-extrabold">شروط وضمان واضحين</h2><p className="mt-1 text-sm text-navy/65">تُراجع سياسة الضمان والتسعير قبل اعتماد عرض السعر النهائي.</p></div>
          </section>
        </div>
      </div>
    </div>
  )
}

function NavigateToHome() {
  const navigate = useNavigate()
  useEffect(() => { navigate('/', { replace: true }) }, [navigate])
  return null
}
