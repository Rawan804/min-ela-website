import { useBookingStore } from '../../../../app/store/useBookingStore'
import type { ServiceId } from '../../types/booking.types'
import { SlotDateField, SlotTimeField } from '../SlotFields'

export default function ScheduleStep({ service }: { service: ServiceId }) {
  const { boxSchedule: s } = useBookingStore((st) => st.data)
  const update = useBookingStore((st) => st.update)
  const set = (key: 'delivery' | 'return') => (slot: typeof s.delivery) => update({ boxSchedule: { ...s, [key]: slot } })
  return (
    <div className="bk-grid-2">
      <SlotDateField label="تاريخ الاستلام" slot={s.delivery} onChange={set('delivery')} />
      <SlotDateField label="تاريخ الإرجاع" slot={s.return} min={s.delivery.date} onChange={set('return')} />
      <SlotTimeField label="وقت الاستلام" slot={s.delivery} service={service} phase="DELIVERY" onChange={set('delivery')} />
      <SlotTimeField label="وقت الإرجاع" slot={s.return} service={service} phase="RETURN" onChange={set('return')} />
    </div>
  )
}
