import type { WindowPhase } from '../api/booking.api.types'
import { useAvailabilityWindows } from '../hooks/useAvailabilityWindows'
import type { ServiceId, SlotDraft } from '../types/booking.types'
import { formatWindow, getLocalDateValue } from '../utils/bookingSchedule'

interface DateProps { label: string; slot: SlotDraft; min?: string; onChange: (slot: SlotDraft) => void }

export function SlotDateField({ label, slot, min, onChange }: DateProps) {
  return (
    <label className="bk-label-wrap">
      <span className="bk-label">{label}</span>
      <input type="date" className="bk-field bk-field--input" min={min || getLocalDateValue()} value={slot.date} aria-label={label}
        onChange={(e) => onChange({ date: e.target.value, window: null })} />
    </label>
  )
}

interface TimeProps { label: string; slot: SlotDraft; service: ServiceId; phase: WindowPhase; onChange: (slot: SlotDraft) => void }

/** Slot data is only selectable when the backend returns real availability windows. */
export function SlotTimeField({ label, slot, service, phase, onChange }: TimeProps) {
  const { data: windows = [], isFetching, isError } = useAvailabilityWindows(service, slot.date, phase)
  const placeholder = !slot.date ? 'اختر التاريخ أولًا' : isFetching ? 'جارٍ تحميل الأوقات…' : isError ? 'الأوقات غير متاحة من الخادم' : 'اختر الوقت'
  return (
    <label className="bk-label-wrap">
      <span className="bk-label">{label}</span>
      <select className="bk-field bk-field--input" aria-label={label} disabled={!slot.date || isFetching} value={slot.window?.startAt ?? ''}
        onChange={(e) => onChange({ ...slot, window: windows.find((w) => w.startAt === e.target.value) ?? null })}>
        <option value="">{placeholder}</option>
        {windows.map((w) => <option key={w.startAt} value={w.startAt}>{formatWindow(w)}</option>)}
      </select>
      <span className="bk-hint">الأوقات المعروضة تجريبية وليست توفرًا مؤكداً من الخادم.</span>
    </label>
  )
}
