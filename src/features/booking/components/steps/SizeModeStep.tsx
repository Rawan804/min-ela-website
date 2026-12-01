import { useBookingStore } from '../../../../app/store/useBookingStore'
import type { ServiceId, SizeMode } from '../../types/booking.types'
import { SlotDateField, SlotTimeField } from '../SlotFields'
import Stepper from '../Stepper'

const MODES: Array<{ id: SizeMode; label: string }> = [
  { id: 'known', label: 'أعرف حجم النقلة' },
  { id: 'expert', label: 'أحتاج خبيرًا لتحديد الحجم · معاينة مجانية' },
]

export default function SizeModeStep({ service }: { service: ServiceId }) {
  const { sizeMode, tripCount, moveSlot, expertSlot } = useBookingStore((s) => s.data)
  const update = useBookingStore((s) => s.update)
  return (
    <div className="bk-stack bk-stack--lg">
      <div className="bk-segment" role="radiogroup" aria-label="طريقة تحديد حجم النقلة">
        {MODES.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={sizeMode === m.id} className={sizeMode === m.id ? 'is-active' : ''} onClick={() => update({ sizeMode: m.id })}>{m.label}</button>
        ))}
      </div>
      {sizeMode === 'known' && (
        <div className="bk-grid-2">
          <div className="bk-stack"><span className="bk-label">عدد نقلات الشاحنة</span><Stepper value={tripCount} onChange={(v) => update({ tripCount: v })} unit="نقلات" label="عدد نقلات الشاحنة" /></div>
          <div className="bk-grid-2 bk-grid-2--tight">
            <SlotDateField label="موعد النقل المفضل" slot={moveSlot} onChange={(s) => update({ moveSlot: s })} />
            <SlotTimeField label="وقت النقل" slot={moveSlot} service={service} phase="MOVE" onChange={(s) => update({ moveSlot: s })} />
          </div>
        </div>
      )}
      {sizeMode === 'expert' && (
        <div className="bk-stack bk-stack--lg">
          <div>
            <h3 className="bk-subhead">لست متأكدًا من الحجم؟ اطلب معاينة مجانية</h3>
            <p className="bk-section__sub">يزورك مندوبنا لتقدير الحجم وعدد النقلات، دون التزام بالحجز. المعاينة تساعد في تحديد حجم الأثاث ومتطلبات النقل.</p>
          </div>
          <div className="bk-grid-2">
            <SlotDateField label="تاريخ زيارة المندوب (اختياري)" slot={expertSlot} onChange={(s) => update({ expertSlot: s })} />
            <SlotTimeField label="وقت الزيارة" slot={expertSlot} service={service} phase="ASSESSMENT" onChange={(s) => update({ expertSlot: s })} />
          </div>
          <p className="bk-hint">لا يتم اعتماد عرض النقل قبل موافقتك.</p>
        </div>
      )}
    </div>
  )
}
