import { useBookingStore } from '../../../../app/store/useBookingStore'
import type { ServiceId } from '../../types/booking.types'
import { SlotDateField, SlotTimeField } from '../SlotFields'

export default function ScheduleStep({ service }: { service: ServiceId }) {
  const { boxSchedule: s } = useBookingStore((st) => st.data)
  const moveSlot = useBookingStore((st) => st.data.moveSlot)
  const update = useBookingStore((st) => st.update)
  const set = (key: 'delivery' | 'return') => (slot: typeof s.delivery) => update({ boxSchedule: { ...s, [key]: slot } })
  if (service === 'boxes-move' || service === 'full') {
    return (
      <div className="bk-grid-2">
        <SlotDateField label="تاريخ توصيل الصناديق" slot={s.delivery} onChange={set('delivery')} />
        <SlotTimeField label="موعد توصيل الصناديق" slot={s.delivery} service={service} phase="boxDelivery" onChange={set('delivery')} />
        <SlotDateField label="تاريخ النقل" slot={moveSlot} min={s.delivery.date || undefined} onChange={(slot) => update({ moveSlot: slot })} />
        <SlotTimeField label="موعد النقل" slot={moveSlot} service={service} phase="moving" onChange={(slot) => update({ moveSlot: slot })} />
        <SlotDateField label="تاريخ إرجاع الصناديق" slot={s.return} min={moveSlot.date || s.delivery.date || undefined} onChange={set('return')} />
        <SlotTimeField label="موعد إرجاع الصناديق" slot={s.return} service={service} phase="boxReturn" onChange={set('return')} />
      </div>
    )
  }
  return (
    <div className="bk-grid-2">
      <SlotDateField label="تاريخ الاستلام" slot={s.delivery} onChange={set('delivery')} />
      <SlotDateField label="تاريخ الإرجاع" slot={s.return} min={s.delivery.date} onChange={set('return')} />
      <SlotTimeField label="وقت الاستلام" slot={s.delivery} service={service} phase="boxDelivery" onChange={set('delivery')} />
      <SlotTimeField label="وقت الإرجاع" slot={s.return} service={service} phase="boxReturn" onChange={set('return')} />
    </div>
  )
}
