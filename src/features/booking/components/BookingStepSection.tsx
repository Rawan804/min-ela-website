import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { toArabicDigits } from '../utils/bookingSchedule'

interface Props {
  id: string
  number: number
  title: string
  subtitle?: string
  errors: string[]
  /** Only the latest visible step shows its continue button. */
  continueLabel?: string
  onContinue?: () => void | Promise<void>
  isSaving?: boolean
  children: ReactNode
}

/** The shared Figma "card section". Fade-only entrance so no layout shift happens when a step appears. */
export default function BookingStepSection({ id, number, title, subtitle, errors, continueLabel, onContinue, isSaving = false, children }: Props) {
  return (
    <motion.section id={`step-${id}`} className="bk-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
      <h2 className="bk-section__title">{toArabicDigits(number)}. {title}</h2>
      {subtitle && <p className="bk-section__sub">{subtitle}</p>}
      <div className="bk-section__body">{children}</div>
      {errors.length > 0 && (
        <ul role="alert" className="bk-errors">{errors.map((message) => <li key={message}>{message}</li>)}</ul>
      )}
      {onContinue && (
        <div className="bk-section__footer">
          <button type="button" className="bk-btn-navy bk-btn-action" onClick={() => void onContinue()} disabled={isSaving}>
            {isSaving ? 'جارٍ حفظ المسودة…' : continueLabel ?? 'متابعة'}
          </button>
        </div>
      )}
    </motion.section>
  )
}
