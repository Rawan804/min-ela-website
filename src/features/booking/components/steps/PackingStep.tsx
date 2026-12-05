import { useBookingStore } from '../../../../app/store/useBookingStore'
import type { PackingMode } from '../../types/booking.types'
import RadioRow from '../RadioRow'

export default function PackingStep({ packingAvailable }: { packingAvailable: boolean }) {
  const packingMode = useBookingStore((s) => s.data.packingMode)
  const update = useBookingStore((s) => s.update)
  const options: Array<{ value: PackingMode; label: string }> = [
    { value: 'self', label: 'سأعبّئ الصناديق بنفسي' },
  ]
  if (packingAvailable) options.push({ value: 'company', label: 'أريد من الشركة تعبئة الصناديق' })

  return (
    <div className="bk-stack">
      <RadioRow
        legend="طريقة تعبئة الصناديق"
        hideLegend
        value={packingMode}
        options={options}
        onChange={(value) => update({ packingMode: value })}
      />
      {!packingAvailable && <p className="bk-hint">خدمة التعبئة من الشركة غير متاحة لهذه الخدمة حالياً.</p>}
      {packingMode === 'company' && <p className="bk-hint">سيضيف الخادم خدمة التعبئة إلى عرض السعر النهائي.</p>}
    </div>
  )
}
