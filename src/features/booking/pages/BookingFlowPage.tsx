import { useEffect, useRef } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { useBookingStore } from '../../../app/store/useBookingStore'
import PackageCards from '../../packages/components/PackageCards'
import BookingStepSection from '../components/BookingStepSection'
import PriceAside from '../components/PriceAside'
import StepBody from '../components/StepBody'
import { isServiceId, SERVICE_SLUGS } from '../constants'
import { useBookingFlow } from '../hooks/useBookingFlow'
import type { ServiceId } from '../types/booking.types'
import { useServices, useService, usePackage } from '../../catalog/hooks/useCatalog'
import { usePackages } from '../../packages/hooks/usePackages'
import { Link } from 'react-router-dom'

export default function BookingFlowPage() {
  const { serviceId } = useParams()
  return isServiceId(serviceId) ? <BookingFlow key={serviceId} service={serviceId} /> : <Navigate to="/book" replace />
}

function BookingFlow({ service }: { service: ServiceId }) {
  const reduceMotion = useReducedMotion()
  const setService = useBookingStore((s) => s.setService)
  const update = useBookingStore((s) => s.update)
  const confirmStep = useBookingStore((s) => s.confirmStep)
  const selectedPackage = useBookingStore((s) => s.data.selectedPackage)
  const { data, visible, continueFrom, errorsFor } = useBookingFlow(service)
  const serviceList = useServices()
  const catalogService = serviceList.data?.find((item) => item.slug === SERVICE_SLUGS[service])
  const serviceDetail = useService(catalogService?.id ?? 0)
  const packagesQuery = usePackages(service === 'full' ? catalogService?.id ?? 0 : 0)
  const selectedPackageId = selectedPackage ? Number(selectedPackage.id) : 0
  const packageDetail = usePackage(service === 'full' ? selectedPackageId : 0)
  const shown = useRef(visible.length)

  useEffect(() => { setService(service) }, [service, setService])

  // When a new step appears, bring it into view only if it landed below the fold.
  useEffect(() => {
    if (visible.length > shown.current) {
      const el = document.getElementById(`step-${visible[visible.length - 1].id}`)
      if (el && el.getBoundingClientRect().top > window.innerHeight * 0.65) window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 96, behavior: reduceMotion ? 'auto' : 'smooth' })
    }
    shown.current = visible.length
  }, [visible, reduceMotion])

  const hasPackageStep = visible[0]?.id === 'package'
  const sections = hasPackageStep ? visible.slice(1) : visible
  const offset = hasPackageStep ? 2 : 1
  const last = visible[visible.length - 1]

  if (serviceList.isPending) return <div className="page-shell" role="status">جارٍ تحميل بيانات الخدمة…</div>
  if (serviceList.isError) return <div className="page-shell" role="alert"><p className="card text-coral">تعذر تحميل بيانات الخدمة من الخادم.</p><button className="btn-light mt-3" onClick={() => void serviceList.refetch()}>إعادة المحاولة</button></div>
  if (!catalogService) return <div className="page-shell"><p className="card">هذه الخدمة غير منشورة أو غير متاحة حالياً.</p><Link className="btn-light mt-3" to="/book">العودة إلى الخدمات</Link></div>
  if (serviceDetail.isPending) return <div className="page-shell" role="status">جارٍ تحميل تفاصيل الخدمة…</div>
  if (serviceDetail.isError) return <div className="page-shell" role="alert"><p className="card text-coral">تعذر تحميل تفاصيل الخدمة.</p><button className="btn-light mt-3" onClick={() => void serviceDetail.refetch()}>إعادة المحاولة</button></div>

  const serviceData = serviceDetail.data

  return (
    <div className="bk-page" dir="rtl">
      <p className="page-crumbs">الرئيسية / خدماتنا / {serviceData.nameAr}</p>
      <h1 className="bk-page__title">{serviceData.nameAr}</h1>
      <p className="bk-page__lead">{serviceData.description}</p>

      {hasPackageStep && (
        <>
          {packagesQuery.isPending && <p role="status" className="card">جارٍ تحميل الباقات المنشورة…</p>}
          {packagesQuery.isError && <p role="alert" className="card text-coral">تعذر تحميل الباقات. <button className="underline" onClick={() => void packagesQuery.refetch()}>إعادة المحاولة</button></p>}
          {packagesQuery.isSuccess && packagesQuery.data.length === 0 && <p role="status" className="card">لا توجد باقات منشورة لهذه الخدمة حالياً.</p>}
          {packagesQuery.data && packagesQuery.data.length > 0 && <PackageCards packages={packagesQuery.data} selectedId={selectedPackage?.id ?? null}
            onSelect={(p) => { update({ selectedPackage: { id: p.id, name: p.name, inspectionRequired: p.inspectionPolicy === 'REQUIRED' } }); confirmStep(service, 'package') }} />}
          {selectedPackage && packageDetail.isPending && <p role="status" className="card">جارٍ تحميل تفاصيل الباقة…</p>}
          {selectedPackage && packageDetail.isError && <p role="alert" className="card text-coral">تعذر تحميل تفاصيل الباقة. <button className="underline" onClick={() => void packageDetail.refetch()}>إعادة المحاولة</button></p>}
          {packageDetail.data && <section className="card mt-4">
            <h2 className="text-xl font-extrabold">{packageDetail.data.nameAr}</h2>
            <p className="mt-2 text-sm leading-6">{packageDetail.data.description}</p>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-cream px-4 py-2"><dt>الصناديق المشمولة</dt><dd className="font-bold">{packageDetail.data.includedBoxes}</dd></div>
              <div className="rounded-xl bg-cream px-4 py-2"><dt>النقلات المشمولة</dt><dd className="font-bold">{packageDetail.data.includedTrips}</dd></div>
              <div className="rounded-xl bg-cream px-4 py-2"><dt>أيام التأجير</dt><dd className="font-bold">{packageDetail.data.includedRentalDays}</dd></div>
              <div className="rounded-xl bg-cream px-4 py-2"><dt>المعاينة</dt><dd className="font-bold">{packageDetail.data.inspectionRequired ? 'مطلوبة' : 'غير مطلوبة'}</dd></div>
            </dl>
          </section>}
        </>
      )}

      {sections.length > 0 && (
        <div className="bk-layout">
          <div className="bk-main">
            {sections.map((step, i) => (
              <BookingStepSection key={step.id} id={step.id} number={i + offset} title={step.title} subtitle={step.subtitle} errors={errorsFor(step)}
                continueLabel={step.continueLabel?.(data)}
                onContinue={step === last && !step.noContinue ? () => continueFrom(step) : undefined}>
                <StepBody id={step.id} service={service} />
              </BookingStepSection>
            ))}
          </div>
          <PriceAside service={service} serviceLabel={serviceData.nameAr} supportedComponents={serviceData.supportedComponents.map((component) => component.nameAr)} />
        </div>
      )}
    </div>
  )
}
