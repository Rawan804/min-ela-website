import { useBookingStore } from '../../../../app/store/useBookingStore'
import type { ServiceId } from '../../types/booking.types'
import NumericInput from '../NumericInput'
import { SlotDateField, SlotTimeField } from '../SlotFields'

export default function PropertyStep({ service }: { service: ServiceId }) {
  const { property, moveSlot } = useBookingStore((s) => s.data)
  const update = useBookingStore((s) => s.update)
  return (
    <div className="bk-grid-2">
      <div><span className="bk-label">عدد الغرف الفعلي</span>
        <NumericInput label="عدد الغرف الفعلي" suffix="غرف" value={property.roomsCount > 0 ? String(property.roomsCount) : ''} placeholder="٠" onChange={(v) => update({ property: { ...property, roomsCount: Number(v || 0) } })} /></div>
      <div><span className="bk-label">المساحة التقريبية</span>
        <NumericInput label="المساحة التقريبية" suffix="م²" value={property.areaM2 > 0 ? String(property.areaM2) : ''} placeholder="٠" onChange={(v) => update({ property: { ...property, areaM2: Number(v || 0) } })} /></div>
      <SlotDateField label="موعد النقل المفضل" slot={moveSlot} onChange={(s) => update({ moveSlot: s })} />
      <SlotTimeField label="وقت النقل" slot={moveSlot} service={service} phase="MOVE" onChange={(s) => update({ moveSlot: s })} />
      <label className="bk-label-wrap bk-span-2"><span className="bk-label">ملاحظات وقطع خاصة</span>
        <input className="bk-field bk-field--input" maxLength={500} placeholder="أضف وصفًا للأثاث أو متطلبات الوصول" value={property.notes} onChange={(e) => update({ property: { ...property, notes: e.target.value } })} /></label>
    </div>
  )
}
