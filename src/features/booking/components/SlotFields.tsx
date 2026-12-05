import type { WindowPhase } from '../api/booking.api.types'
import { useAvailabilityWindows } from '../hooks/useAvailabilityWindows'
import { useBookingStore } from '../../../app/store/useBookingStore'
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

interface TimeProps { label: string; slot: SlotDraft; service: ServiceId; phase: WindowPhase | null; onChange: (slot: SlotDraft) => void }

/** المنطقة التي تحدث فيها المرحلة: تسليم الصناديق، إرجاعها، أو الانطلاق للنقل (areaId مطلوب من الباك). */
function useAreaIdForPhase(service: ServiceId, phase: WindowPhase | null) {
  return useBookingStore((s) => {
    const { boxAddresses, route } = s.data
    const address = service === 'boxes'
      ? (phase === 'boxReturn' ? boxAddresses.return : boxAddresses.delivery)
      : phase === 'boxReturn' ? route.destination : route.origin
    return address.location?.areaId
  })
}

/** Slot data is only selectable when the backend returns real availability windows. */
export function SlotTimeField({ label, slot, service, phase, onChange }: TimeProps) {
  const areaId = useAreaIdForPhase(service, phase)
  const { data: windows = [], isFetching, isError } = useAvailabilityWindows(service, slot.date, phase, areaId)
  /** phase=null: لا يوجد في Swagger endpoint لأوقات المعاينة، فلا نعرض أوقاتاً مخترعة. */
  const placeholder = phase === null ? 'تحديد وقت المعاينة غير متاح حالياً' : !slot.date ? 'اختر التاريخ أولًا' : !areaId ? 'حدد العنوان أولًا لعرض الأوقات' : isFetching ? 'جارٍ تحميل الأوقات…' : isError ? 'الأوقات غير متاحة من الخادم' : windows.length === 0 ? 'لا توجد أوقات متاحة في هذا اليوم' : 'اختر الوقت'
  return (
    <label className="bk-label-wrap">
      <span className="bk-label">{label}</span>
      <select className="bk-field bk-field--input" aria-label={label} disabled={phase === null || !slot.date || !areaId || isFetching} value={slot.window?.startAt ?? ''}
        onChange={(e) => onChange({ ...slot, window: windows.find((w) => w.startAt === e.target.value) ?? null })}>
        <option value="">{placeholder}</option>
        {windows.map((w) => <option key={w.startAt} value={w.startAt}>{formatWindow(w)}</option>)}
      </select>
      <span className="bk-hint">الأوقات المعروضة مرشّحة من الخادم وليست حجزاً مؤكداً.</span>
    </label>
  )
}
