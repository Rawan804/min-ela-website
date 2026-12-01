import { useEffect, useRef } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { useBookingStore } from '../../../app/store/useBookingStore'
import PackageCards from '../../packages/components/PackageCards'
import { usePackages } from '../../packages/hooks/usePackages'
import { MOCK_SERVICE_IDS } from '../api/booking.mock'
import BookingStepSection from '../components/BookingStepSection'
import PriceAside from '../components/PriceAside'
import StepBody from '../components/StepBody'
import { isServiceId } from '../constants'
import { SERVICE_CONTENT } from '../content'
import { useBookingFlow } from '../hooks/useBookingFlow'
import type { ServiceId } from '../types/booking.types'

export default function BookingFlowPage() {
  const { serviceId } = useParams()
  return isServiceId(serviceId) ? <BookingFlow key={serviceId} service={serviceId} /> : <Navigate to="/book" replace />
}

function BookingFlow({ service }: { service: ServiceId }) {
  const content = SERVICE_CONTENT[service]
  const reduceMotion = useReducedMotion()
  const setService = useBookingStore((s) => s.setService)
  const update = useBookingStore((s) => s.update)
  const confirmStep = useBookingStore((s) => s.confirmStep)
  const selectedPackage = useBookingStore((s) => s.data.selectedPackage)
  const { data, visible, continueFrom, errorsFor } = useBookingFlow(service)
  const { data: packages = [] } = usePackages(MOCK_SERVICE_IDS.full)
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

  return (
    <div className="bk-page" dir="rtl">
      <p className="page-crumbs">الرئيسية / خدماتنا / {content.crumb}</p>
      <h1 className="bk-page__title">{content.title}</h1>
      <p className="bk-page__lead">{content.lead}</p>

      {hasPackageStep && (
        <PackageCards packages={packages} selectedId={selectedPackage?.id ?? null}
          onSelect={(p) => { update({ selectedPackage: { id: p.id, name: p.name, inspectionRequired: p.inspectionPolicy === 'REQUIRED' } }); confirmStep(service, 'package') }} />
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
          <PriceAside service={service} />
        </div>
      )}
    </div>
  )
}
