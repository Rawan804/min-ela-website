import { Check } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { Reveal, StaggerGroup, StaggerItem } from '../../../shared/components/Reveal'
import boxScan from '../../../shared/assets/box-scan-wide.avif'
import { WHY_POINTS } from '../constants'

export default function WhySection() {
  const reduceMotion = useReducedMotion()

  return (
    <section id="why" className="why-section grid grid-cols-1 md:grid-cols-2">
      <div className="why-copy flex flex-col justify-center">
        <Reveal>
          <h2 className="text-3xl font-extrabold leading-snug sm:text-4xl">
            لماذا «مِن إلى»؟<br />
            مو بس نقل...<br />
            كل تفصيلة في مكانها.
          </h2>
        </Reveal>
        <StaggerGroup className="why-points mt-5 grid gap-2">
          {WHY_POINTS.map((point) => (
            <StaggerItem key={point} className="flex items-start gap-2 text-sm leading-7">
              <Check size={18} className="mt-1 shrink-0" />
              <span>{point}</span>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
      <Reveal delay={0.12} className="why-media overflow-hidden">
        <motion.img
          src={boxScan}
          alt="مسح رمز QR على أحد صناديق النقل"
          className="section-photo h-full w-full object-cover"
          loading="lazy"
          initial={reduceMotion ? false : { scale: 1.07 }}
          whileInView={reduceMotion ? undefined : { scale: 1.015 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </Reveal>
    </section>
  )
}
