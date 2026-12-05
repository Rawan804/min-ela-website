import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { useBookingStore } from '../../../app/store/useBookingStore'
import Logo from '../../../shared/components/Logo'
import ThemeToggle from '../../../shared/components/ThemeToggle'
import boxesImage from '../../../shared/assets/boxes-3d.avif'
import movingImage from '../../../shared/assets/hero-slanted.avif'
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
import {
  getPackageExtraComponents,
  isBoxRentalServiceCode,
  isTemporaryStorageComponent,
  type PackageCardData,
  type PackagePublicDto,
  type ServiceComponentPublic,
} from '../../catalog/api/catalogApi'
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
  const [mobileStarted, setMobileStarted] = useState(false)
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

  useEffect(() => {
    const selected = data.selectedPackage
    const packageData = packageDetail.data
    const serviceComponents = serviceDetail.data?.supportedComponents
    if (service !== 'full' || !selected || !packageData || !serviceComponents || Number(selected.id) !== packageData.id) return

    const allowedExtraComponentCodes = getPackageExtraComponents(serviceComponents, packageData).map((component) => component.code)
    const allowedCodes = new Set(allowedExtraComponentCodes.map((code) => code.trim().toUpperCase()))
    const extraComponentCodes = data.extraComponentCodes.filter((code) => allowedCodes.has(code.trim().toUpperCase()))
    const sameAllowed = selected.allowedExtraComponentCodes?.length === allowedExtraComponentCodes.length
      && selected.allowedExtraComponentCodes.every((code, index) => code === allowedExtraComponentCodes[index])
    const sameSelected = extraComponentCodes.length === data.extraComponentCodes.length
    if (sameAllowed && sameSelected) return

    update({
      selectedPackage: { ...selected, allowedExtraComponentCodes },
      extraComponentCodes,
    })
  }, [data.extraComponentCodes, data.selectedPackage, packageDetail.data, service, serviceDetail.data?.supportedComponents, update])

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

  const selectPackage = async (pkg: PackageCardData) => {
    setMobileStarted(true)
    const supportedCodes = new Set(pkg.optionalExtraComponentCodes ?? [])
    const allowedExtraComponentCodes = serviceDetail.data?.supportedComponents
      .filter((component) => supportedCodes.has(component.code.trim().toUpperCase()))
      .map((component) => component.code) ?? []
    const allowedCodes = new Set(allowedExtraComponentCodes.map((code) => code.trim().toUpperCase()))
    const extraComponentCodes = useBookingStore.getState().data.extraComponentCodes
      .filter((code) => allowedCodes.has(code.trim().toUpperCase()))
    update({
      selectedPackage: {
        id: pkg.id,
        name: pkg.name,
        inspectionRequired: pkg.inspectionPolicy === 'REQUIRED',
        allowedExtraComponentCodes,
      },
      extraComponentCodes,
    })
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
    <div className={`bk-page bk-page--service${mobileStarted ? ' is-mobile-started' : ''}`} dir="rtl">
      <MobileServiceHeader />
      <div className="bk-service-heading">
        <p className="page-crumbs">الرئيسية / خدماتنا / {serviceData.nameAr}</p>
        <h1 className="bk-page__title">{serviceData.nameAr}</h1>
        <p className="bk-page__lead">{serviceData.description}</p>
      </div>
      <MobileServiceOverview service={service} onStart={() => setMobileStarted(true)} />
      {draftSession.order && <p className="mb-4 text-sm text-navy/60">نحفظ تقدمك تلقائياً في مسودة مرتبطة بحسابك.</p>}
      {draftSession.error && <p role="alert" className="card mb-4 text-coral">{draftSession.error}</p>}
      {draftSession.warning && <p role="status" className="card mb-4">{draftSession.warning}</p>}
      {draftSession.requirements && draftSession.requirements.missingFields.length > 0 && (
        <p className="card mb-4 text-sm" role="status">لإكمال طلبك، بقي: {missingFieldLabels(draftSession.requirements.missingFields).join('، ')}</p>
      )}

      {hasPackageStep && (
        <div className="bk-package-area">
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
          {packageDetail.data && <PackageAddOns components={serviceData.supportedComponents} packageData={packageDetail.data} />}
        </div>
      )}

      {sections.length > 0 && (
        <div className="bk-layout bk-service-flow">
          <div className="bk-main">
            {sections.map((step, i) => (
              <BookingStepSection key={step.id} id={step.id} number={i + offset} title={step.title} subtitle={step.subtitle} errors={errorsFor(step)}
                continueLabel={step.continueLabel?.(data)}
                isSaving={draftSession.isSaving}
                onContinue={step === last && !step.noContinue ? () => continueAndSave(step) : undefined}>
                <StepBody id={step.id} service={service} draft={draftSession}
                  packingAvailable={serviceData.supportedComponents.some((component) => component.code === 'PACKING')} />
              </BookingStepSection>
            ))}
          </div>
          <PriceAside
            service={service}
            serviceLabel={serviceData.nameAr}
            supportedComponents={serviceData.supportedComponents
              .filter((component) => !isTemporaryStorageComponent(component.code) && !isBoxRentalServiceCode(component.code))
              .map((component) => component.nameAr)}
          />
        </div>
      )}
      <MobileServiceNavigation />
    </div>
  )
}

const MOBILE_SERVICE_CONTENT: Record<ServiceId, {
  number: string
  title: string
  lead: string
  image?: string
  imageAlt?: string
  cardTitle: string
  description: string
  notice?: string
}> = {
  boxes: {
    number: '١',
    title: 'تأجير صناديق',
    lead: 'صناديق أكثر، فوضى أقل',
    image: boxesImage,
    imageAlt: 'صناديق من إلى القابلة لإعادة الاستخدام',
    cardTitle: 'استلم. عبّئ. أعد الصناديق.',
    description: 'صناديق متينة قابلة لإعادة الاستخدام. حدّد العدد وموعد التوصيل والإرجاع، واحصل على عرض فوري.',
  },
  'boxes-move': {
    number: '٢',
    title: 'تأجير صناديق مع نقل',
    lead: 'صناديقك ونقلتك، بنظام واحد.',
    image: movingImage,
    imageAlt: 'فريق من إلى ينقل الصناديق إلى الشاحنة',
    cardTitle: 'من التعبئة إلى العنوان الجديد',
    description: 'استلم صناديقك، جهّز أغراضك، ودع فريقنا يتولى نقلها بأمان إلى منزلك الجديد.',
  },
  furniture: {
    number: '٣',
    title: 'نقل الأثاث',
    lead: 'أثاثك بأمان، مهما كان الحجم',
    image: movingImage,
    imageAlt: 'فريق من إلى ينقل الأثاث والصناديق',
    cardTitle: 'يشمل: التحميل والنقل والتنزيل فقط',
    description: 'ننقل أثاثك بعناية من موقعك إلى الوجهة المحددة.',
    notice: 'لا تشمل الخدمة فك الأثاث أو تركيبه أو تغليفه.',
  },
  full: {
    number: '٤',
    title: 'النقل الكامل',
    lead: 'من أول صندوق إلى آخر تفصيلة.',
    cardTitle: '',
    description: 'نرتّب تفاصيل نقلك بالكامل؛ من التعبئة والتغليف إلى النقل والتسليم، لتنتقل براحة.',
  },
}

function MobileServiceHeader() {
  return (
    <header className="mobile-service-header">
      <Link to="/book" className="mobile-service-back"><ArrowLeft size={14} /> <span>رجوع</span></Link>
      <div className="mobile-service-header__brand">
        <ThemeToggle />
        <Link to="/" aria-label="الصفحة الرئيسية" className="mobile-service-logo"><Logo size={30} /></Link>
      </div>
    </header>
  )
}

function MobileServiceOverview({ service, onStart }: { service: ServiceId; onStart: () => void }) {
  const content = MOBILE_SERVICE_CONTENT[service]
  return (
    <section className={`mobile-service-overview mobile-service-overview--${service}`}>
      <p className="mobile-service-eyebrow">خدماتنا - {content.number}</p>
      <h1 className="mobile-service-title">{content.title}</h1>
      <p className="mobile-service-lead">{content.lead}</p>
      {content.image && <img className="mobile-service-image" src={content.image} alt={content.imageAlt} />}
      <div className={`mobile-service-card${content.notice ? ' mobile-service-card--notice' : ''}`}>
        {content.cardTitle && <h2>{content.cardTitle}</h2>}
        <p>{content.description}</p>
      </div>
      {content.notice && <p className="mobile-service-notice">{content.notice}</p>}
      {service !== 'full' && (
        <>
          <button type="button" className="mobile-service-start" onClick={onStart}>ابدأ</button>
          <button type="button" className="mobile-service-storage" onClick={onStart}>تحتاج تخزينًا مؤقتًا؟</button>
        </>
      )}
    </section>
  )
}

function MobileServiceNavigation() {
  return (
    <nav className="mobile-service-navigation" aria-label="التنقل">
      <Link to="/">الرئيسية</Link>
      <Link to="/orders">طلباتي</Link>
      <Link to="/book" aria-current="page">الخدمات</Link>
    </nav>
  )
}

function PackageAddOns({ components, packageData }: { components: ServiceComponentPublic[]; packageData: PackagePublicDto }) {
  const selected = useBookingStore((state) => state.data.extraComponentCodes)
  const update = useBookingStore((state) => state.update)
  const options = getPackageExtraComponents(components, packageData)

  if (options.length === 0) return null
  return (
    <section className="card mt-4">
      <h2 className="text-lg font-extrabold">خدمات إضافية للباقة</h2>
      <p className="mt-1 text-sm text-navy/65">اختر ما تحتاجه؛ سيظهر السعر النهائي ضمن عرض السعر من الخادم.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {options.map((component) => {
          const code = component.code.trim().toUpperCase()
          const checked = selected.some((item) => item.trim().toUpperCase() === code)
          return (
            <label key={component.code} className="flex items-start gap-3 rounded-xl bg-cream p-4">
              <input type="checkbox" className="mt-1 accent-coral" checked={checked}
                onChange={() => update({ extraComponentCodes: checked ? selected.filter((item) => item.trim().toUpperCase() !== code) : [...selected, component.code] })} />
              <span><span className="block font-bold">{component.nameAr}</span>
                {component.description && <span className="mt-1 block text-sm text-navy/65">{component.description}</span>}</span>
            </label>
          )
        })}
      </div>
    </section>
  )
}
