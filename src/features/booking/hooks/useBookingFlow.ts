import { useMemo, useState } from 'react'
import { useBookingStore } from '../../../app/store/useBookingStore'
import { FLOWS, stepKey, type StepDef } from '../flows/booking.flows'
import type { ServiceId } from '../types/booking.types'

/**
 * Progressive disclosure: a step is visible when every step before it is confirmed AND still valid.
 * Editing an earlier step so it becomes invalid hides later steps again, but never erases their data.
 */
export function useBookingFlow(service: ServiceId) {
  const data = useBookingStore((s) => s.data)
  const confirmed = useBookingStore((s) => s.confirmed)
  const confirmStep = useBookingStore((s) => s.confirmStep)
  const [attempted, setAttempted] = useState<Record<string, boolean>>({})

  const visible = useMemo(() => {
    const out: StepDef[] = []
    for (const step of FLOWS[service]) {
      out.push(step)
      if (step.id === 'review') break
      if (!(confirmed[stepKey(service, step.id)] && step.validate(data).length === 0)) break
    }
    return out
  }, [service, data, confirmed])

  /** Validates, then reveals the next step. Returns false (and flags errors) when data is incomplete. */
  const continueFrom = (step: StepDef) => {
    setAttempted((a) => ({ ...a, [stepKey(service, step.id)]: true }))
    if (step.validate(data).length > 0) return false
    confirmStep(service, step.id)
    return true
  }

  const errorsFor = (step: StepDef) => (attempted[stepKey(service, step.id)] ? step.validate(data) : [])
  return { data, visible, continueFrom, errorsFor, confirmStep }
}
