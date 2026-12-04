import { useEffect, useRef } from 'react'
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { useBookingStore } from '../../../app/store/useBookingStore'
import { MinElaLoader } from '../../../shared/components/LoadingSkeletons'
import PackageCards from '../../packages/components/PackageCards'
import BookingStepSection from '../components/BookingStepSection'
import PriceAside from '../components/PriceAside'
import StepBody from '../components/StepBody'
import { isServiceId, SERVICE_NAMES, SERVICE_SLUGS } from '../constants'
import { useBookingFlow } from '../hooks/useBookingFlow'
import type { ServiceId } from '../types/booking.types'
import { useServices, useService, usePackage } from '../../catalog/hooks/useCatalog'
import { usePackages } from '../../packages/hooks/usePackages'
import { useOrderDraftSession } from '../../orders/hooks/useOrderDraftSession'
import { missingFieldLabels } from '../../orders/utils/draftFieldLabels'
import { useAuth } from '../../auth/hooks/useAuth'
export default function BookingFlowPage() {
  const { serviceId } = useParams()
  const [searchParams] = useSearchParams()
  const draftId = searchParams.get('draftId') ?? undefined
  return isServiceId(serviceId) ? <BookingFlow key={`${serviceId}:${draftId ?? 'new'}`} service={serviceId} draftId={draftId} /> : <Navigate to="/book" replace />
}

function BookingFlow({ service, draftId }: { service: ServiceId; draftId?: string }) {
  const reduceMotion = useReducedMotion()
  const auth = useAuth()
  const location = useLocation()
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
  const draftSession = useOrderDraftSession(catalogService?.id, service, draftId)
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

  const continueAndSave = async (step: (typeof visible)[number]) => {
    if (step.validate(data).length > 0) {
      continueFrom(step)
      return
    }
    if (!auth.isAuthenticated || draftSession.state === 'unauthenticated') {
      continueFrom(step)
      return
    }
    try {
      await draftSession.saveStep(step.id)
      continueFrom(step)
    } catch {
      // The session hook exposes the server error in the booking page.
    }
  }

  const selectPackage = async (pkg: { id: string; name: string; inspectionPolicy: 'OPTIONAL' | 'REQUIRED' }) => {
    update({ selectedPackage: { id: pkg.id, name: pkg.name, inspectionRequired: pkg.inspectionPolicy === 'REQUIRED' } })
    if (!auth.isAuthenticated || draftSession.state === 'unauthenticated') {
      confirmStep(service, 'package')
      return
    }
    try {
      await draftSession.saveStep('package')
      confirmStep(service, 'package')
    } catch {
      // Keep the package step open until the selection is saved.
    }
  }

  if (serviceList.isPending) return <div className="page-shell" role="status">جارٍ تحميل بيانات الخدمة…</div>
  if (serviceList.isError) return <div className="page-shell" role="alert"><p className="card text-coral">تعذر تحميل بيانات الخدمة من الخادم.</p><button className="btn-light mt-3" onClick={() => void serviceList.refetch()}>إعادة المحاولة</button></div>
  if (!catalogService) return <div className="page-shell"><p className="card">هذه الخدمة غير منشورة أو غير متاحة حالياً.</p><Link className="btn-light mt-3" to="/book">العودة إلى الخدمات</Link></div>
  if (serviceDetail.isPending) return <div className="page-shell" role="status">جارٍ تحميل تفاصيل الخدمة…</div>
  if (serviceDetail.isError) return <div className="page-shell" role="alert"><p className="card text-coral">تعذر تحميل تفاصيل الخدمة.</p><button className="btn-light mt-3" onClick={() => void serviceDetail.refetch()}>إعادة المحاولة</button></div>

  const serviceData = serviceDetail.data

  if (draftSession.state === 'checking' && (auth.isAuthenticated || draftId)) return <div className="page-shell"><MinElaLoader label="جارٍ تجهيز مسودتك" /></div>
  if (draftSession.state === 'unauthenticated' && draftId) return (
    <div className="page-shell" dir="rtl">
      <section className="card text-center">
        <h1 className="text-xl font-extrabold">سجّل الدخول لمتابعة الحجز</h1>
        <p className="mt-2 text-navy/65">يتم حفظ تفاصيل الحجز في مسودة مرتبطة بحسابك.</p>
        <Link to={`/login?returnTo=${encodeURIComponent(`${location.pathname}${location.search}`)}`} className="btn-coral mt-5 inline-flex">تسجيل الدخول</Link>
      </section>
    </div>
  )
  if (draftSession.state === 'existing' && draftSession.order) return (
    <div className="page-shell" dir="rtl">
      <section className="card">
        <p className="page-crumbs">{SERVICE_NAMES[service]}</p>
        <h1 className="text-2xl font-extrabold">لديك مسودة حجز محفوظة</h1>
        <p className="mt-2 text-navy/65">يمكنك متابعة المسودة الحالية أو إعادة البدء. لن يتم إنشاء طلب مكرر.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className="btn-coral" disabled={draftSession.isSaving} onClick={() => void draftSession.resume()}>متابعة المسودة</button>
          <button type="button" className="btn-light" disabled={draftSession.isSaving} onClick={() => void draftSession.restart()}>{draftSession.isSaving ? 'جارٍ التحديث…' : 'إعادة البدء'}</button>
        </div>
        {draftSession.error && <p role="alert" className="mt-4 text-coral">{draftSession.error}</p>}
      </section>
    </div>
  )
  if (draftSession.state === 'error') return (
    <div className="page-shell" dir="rtl">
      <section className="card" role="alert">
        <h1 className="text-xl font-extrabold text-coral">تعذر تجهيز مسودة الحجز</h1>
        <p className="mt-2">{draftSession.error}</p>
        <button type="button" className="btn-light mt-4" onClick={draftSession.retry}>إعادة المحاولة</button>
      </section>
    </div>
  )

  return (
    <div className="bk-page" dir="rtl">
      <p className="page-crumbs">الرئيسية / خدماتنا / {serviceData.nameAr}</p>
      <h1 className="bk-page__title">{serviceData.nameAr}</h1>
      <p className="bk-page__lead">{serviceData.description}</p>
    {draftSession.order && <p className="mb-4 text-sm text-navy/60">نحفظ تقدمك تلقائياً في مسودة مرتبطة بحسابك.</p>}
      {draftSession.error && <p role="alert" className="card mb-4 text-coral">{draftSession.error}</p>}
      {draftSession.warning && <p role="status" className="card mb-4">{draftSession.warning}</p>}
      {draftSession.requirements && draftSession.requirements.missingFields.length > 0 && (
        <p className="card mb-4 text-sm" role="status">لإكمال طلبك، بقي: {missingFieldLabels(draftSession.requirements.missingFields).join('، ')}</p>
      )}

      {hasPackageStep && (
        <>
          {packagesQuery.isPending && <p role="status" className="card">جارٍ تحميل الباقات المنشورة…</p>}
          {packagesQuery.isError && <p role="alert" className="card text-coral">تعذر تحميل الباقات. <button className="underline" onClick={() => void packagesQuery.refetch()}>إعادة المحاولة</button></p>}
          {packagesQuery.isSuccess && packagesQuery.data.length === 0 && <p role="status" className="card">لا توجد باقات منشورة لهذه الخدمة حالياً.</p>}
          {packagesQuery.data && packagesQuery.data.length > 0 && <PackageCards packages={packagesQuery.data} selectedId={selectedPackage?.id ?? null}
            onSelect={(p) => void selectPackage(p)} />}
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
                isSaving={draftSession.isSaving}
                onContinue={step === last && !step.noContinue ? () => continueAndSave(step) : undefined}>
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
