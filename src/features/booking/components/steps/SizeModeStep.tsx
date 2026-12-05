import { useBookingStore } from '../../../../app/store/useBookingStore'
import type { SizeMode } from '../../types/booking.types'
import InspectionStep from './InspectionStep'

const MODES: Array<{ id: SizeMode; label: string }> = [
  { id: 'known', label: 'أعرف حجم نقلتي' },
  { id: 'expert', label: 'أحتاج موظفًا لتقدير الحجم' },
]

export default function SizeModeStep() {
  const { sizeMode } = useBookingStore((s) => s.data)
  const update = useBookingStore((s) => s.update)
  return (
    <div className="bk-stack bk-stack--lg">
      <div className="bk-segment" role="radiogroup" aria-label="طريقة تحديد حجم النقلة">
        {MODES.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={sizeMode === m.id} className={sizeMode === m.id ? 'is-active' : ''} onClick={() => update({ sizeMode: m.id })}>{m.label}</button>
        ))}
      </div>
      {sizeMode === 'known' && (
        <p className="bk-hint">تابع إلى الخطوة التالية لإدخال عناوين النقل وموعده.</p>
      )}
      {sizeMode === 'expert' && (
        <>
          <p className="bk-hint">سيزورك موظفنا لتقدير حجم الأثاث.</p>
          <InspectionStep />
        </>
      )}
    </div>
  )
}
