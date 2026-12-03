import { useState } from 'react'
import { useBookingStore } from '../../../../app/store/useBookingStore'
import { estimateBoxes } from '../../api/booking.api'
import { useCatalogServiceId } from '../../hooks/useCatalogServiceId'
import type { ServiceId } from '../../types/booking.types'
import { toArabicDigits } from '../../utils/bookingSchedule'
import NumericInput from '../NumericInput'
import RadioRow from '../RadioRow'
import Stepper from '../Stepper'

export default function QuantityStep({ service }: { service: ServiceId }) {
  const { boxCount, calculator } = useBookingStore((s) => s.data)
  const update = useBookingStore((s) => s.update)
  const serviceId = useCatalogServiceId(service)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [suggested, setSuggested] = useState<number | null>(null)
  const [hint, setHint] = useState('')
  const setCalc = (patch: Partial<typeof calculator>) => update({ calculator: { ...calculator, ...patch } })

  const onCalculate = async () => {
    if (!calculator.category || calculator.rooms < 1 || !calculator.density) return setHint('اختر نوع العقار وعدد الغرف وكثافة الأغراض.')
    setHint(''); setBusy(true)
    try {
      const { estimatedQuantity } = await estimateBoxes({ serviceId: serviceId ?? 0, propertyCategory: calculator.category, roomsCount: calculator.rooms, density: calculator.density })
      setSuggested(estimatedQuantity)
      update({ boxCount: estimatedQuantity }) // adopted as a starting value; the user can still edit it
    } catch { setHint('الحاسبة غير متاحة من الخادم حالياً. أدخل العدد يدوياً.') } finally { setBusy(false) }
  }

  return (
    <div className="bk-grid-2">
      <div className="bk-stack">
        <span className="bk-label">عدد الصناديق · قابل للتعديل</span>
        <Stepper value={boxCount} onChange={(v) => update({ boxCount: v })} unit="صندوق" label="عدد الصناديق" />
        <div className="bk-calc-cta">
          <h3 className="bk-calc-cta__title">لا تعرف عدد الصناديق؟</h3>
          <p className="bk-calc-cta__text">استخدم الحاسبة لتقدير العدد المناسب لعقارك، أو تابع بالعدد الذي أدخلته أعلاه.</p>
          <div className="bk-calc-cta__actions">
            <button type="button" className="bk-btn-navy" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="bk-calc-panel" disabled={open}>استخدم الحاسبة</button>
            <button type="button" className="bk-btn-outline" onClick={() => { setOpen(false); setHint('') }}>أعرف العدد · متابعة</button>
          </div>
        </div>
        {suggested !== null && <p role="status" className="bk-hint">النتيجة المقترحة: {toArabicDigits(suggested)} صندوقًا — يمكنك تعديلها.</p>}
      </div>
      {open && (
        <div className="bk-panel" id="bk-calc-panel">
          <h3 className="bk-panel__title">حاسبة الصناديق</h3>
          <p role="note" className="bk-hint">نتيجة تجريبية محلية وليست تقديراً من Backend.</p>
          <div className="bk-panel__row">
            <RadioRow legend="نوع العقار" value={calculator.category} onChange={(category) => setCalc({ category })}
              options={[{ value: 'HOME', label: 'منزل' }, { value: 'OFFICE', label: 'مكتب' }]} />
            <div>
              <span className="bk-label">عدد الغرف</span>
              <NumericInput label="عدد الغرف" suffix="غرف" value={calculator.rooms > 0 ? String(calculator.rooms) : ''} placeholder="٠" onChange={(v) => setCalc({ rooms: Number(v || 0) })} />
            </div>
          </div>
          <RadioRow legend="كثافة الأغراض" value={calculator.density} onChange={(density) => setCalc({ density })}
            options={[{ value: 'low', label: 'منخفضة' }, { value: 'medium', label: 'متوسطة' }, { value: 'high', label: 'عالية' }]} />
          {hint && <p role="alert" className="bk-hint bk-hint--error">{hint}</p>}
          <button type="button" className="bk-btn-navy" onClick={onCalculate} disabled={busy}>{busy ? 'جارٍ الحساب…' : 'احسب عدد الصناديق'}</button>
        </div>
      )}
    </div>
  )
}
