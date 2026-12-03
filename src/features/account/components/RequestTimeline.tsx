import type { AppointmentView, OrderMilestone } from '../types/account.types'
import { MILESTONE_LABELS, milestoneCaption } from '../utils/timeline'
import { toArabicDigits } from '../utils/format'

interface Props { milestones: OrderMilestone[]; appointment?: AppointmentView | null; cancelled: boolean }

/** Stages come from the server (per service and status); the UI only draws them. */
export default function RequestTimeline({ milestones, appointment, cancelled }: Props) {
  if (!milestones.length) return null
  return (
    <ol className="acc-steps" style={{ ['--steps' as string]: milestones.length }} aria-label="مراحل الطلب">
      {milestones.map((m, index) => {
        const stopped = cancelled && m.state !== 'DONE'
        return (
          <li key={m.code} className={`acc-step is-${m.state.toLowerCase()}${stopped ? ' is-stopped' : ''}`} aria-current={m.state === 'CURRENT' && !cancelled ? 'step' : undefined}>
            <span key={`${m.state}-${stopped}`} className="acc-step__dot" aria-hidden="true">
              {stopped && m.state === 'CURRENT' ? '✕' : m.state === 'DONE' ? '✓' : toArabicDigits(index + 1)}
            </span>
            <span className="acc-step__text">
              <b className="acc-step__label">{MILESTONE_LABELS[m.code]}</b>
              <span className="acc-step__caption">{stopped && m.state === 'CURRENT' ? 'أُلغي الطلب' : milestoneCaption(m, appointment)}</span>
            </span>
            <span className="sr-only">{m.state === 'DONE' ? ' (مكتملة)' : m.state === 'CURRENT' ? ' (المرحلة الحالية)' : ' (قادمة)'}</span>
          </li>
        )
      })}
    </ol>
  )
}
