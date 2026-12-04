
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

  const setCalc = (patch: Partial<typeof calculator>) =>
    update({ calculator: { ...calculator, ...patch } })

  const onCalculate = async () => {
    if (
      !calculator.category ||
      calculator.rooms < 1 ||
      !calculator.density
    ) {
      setHint('اختر نوع العقار وعدد الغرف وكثافة الأغراض.')
      return
    }

    setHint('')
    setBusy(true)

    try {
      const { estimatedQuantity } = await estimateBoxes({
        serviceId: serviceId ?? 0,
        propertyCategory: calculator.category,
        roomsCount: calculator.rooms,
        density: calculator.density,
      })

      setSuggested(estimatedQuantity)
      update({ boxCount: estimatedQuantity })
    } catch {
      setHint('الحاسبة غير متاحة من الخادم حالياً. أدخل العدد يدوياً.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="bk-stack gap-3">

      {/* إدخال عدد الصناديق */}
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-3">

        <div className="mb-2 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold text-slate-800">
              عدد الصناديق
            </h3>
            <p className="mt-0.5 text-[10px] text-slate-500">
              حدد العدد الذي تحتاجه
            </p>
          </div>

          <span className="rounded-full bg-cyan-50 px-2 py-1 text-[10px] font-semibold text-slate-600">
            قابل للتعديل
          </span>
        </div>

        {/* حقل العدد */}
        <div className="max-w-[260px]">
          <Stepper
            value={boxCount}
            onChange={(v) => update({ boxCount: v })}
            unit="صندوق"
            label="عدد الصناديق"
          />
        </div>

        {/* رابط الحاسبة */}
        <button
          type="button"
          className="mt-2 border-t border-slate-100 pt-2 text-[11px] font-bold text-coral transition hover:opacity-70"
          onClick={() => {
            setOpen((value) => !value)
            setHint('')
          }}
          aria-expanded={open}
          aria-controls="bk-calc-panel"
        >
          {open
            ? '↑ العودة للإدخال اليدوي'
            : 'لا تعرف العدد المناسب؟ استخدم الحاسبة ←'}
        </button>

        {/* العدد المقترح */}
        {suggested !== null && (
          <div
            role="status"
            className="mt-2 rounded-lg bg-cyan-50 px-3 py-2"
          >
            <p className="text-xs font-semibold text-slate-700">
              العدد المقترح: {toArabicDigits(suggested)} صندوقاً
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              يمكنك تعديل العدد يدوياً.
            </p>
          </div>
        )}
      </section>

      {/* حاسبة الصناديق */}
      {open && (
        <section
          className="bk-panel"
          id="bk-calc-panel"
        >
          <div className="mb-3">
            <h3 className="bk-panel__title">
              حاسبة الصناديق
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              أجب عن الأسئلة لنقدّر لك العدد المناسب.
            </p>
          </div>

          <p role="note" className="bk-hint">
            نتيجة تجريبية محلية وليست تقديراً من Backend.
          </p>

          <div className="bk-panel__row">
            <RadioRow
              legend="نوع العقار"
              value={calculator.category}
              onChange={(category) => setCalc({ category })}
              options={[
                { value: 'HOME', label: 'منزل' },
                { value: 'OFFICE', label: 'مكتب' },
              ]}
            />

            <div>
              <span className="bk-label">عدد الغرف</span>
              <NumericInput
                label="عدد الغرف"
                suffix="غرف"
                value={calculator.rooms > 0 ? String(calculator.rooms) : ''}
                placeholder="٠"
                onChange={(v) => setCalc({ rooms: Number(v || 0) })}
              />
            </div>
          </div>

          <div className="mt-3">
            <RadioRow
              legend="كثافة الأغراض"
              value={calculator.density}
              onChange={(density) => setCalc({ density })}
              options={[
                { value: 'low', label: 'منخفضة' },
                { value: 'medium', label: 'متوسطة' },
                { value: 'high', label: 'عالية' },
              ]}
            />
          </div>

          {hint && (
            <p
              role="alert"
              className="bk-hint bk-hint--error"
            >
              {hint}
            </p>
          )}

          <button
            type="button"
            className="bk-btn-navy"
            onClick={onCalculate}
            disabled={busy}
          >
            {busy ? 'جارٍ الحساب…' : 'احسب عدد الصناديق'}
          </button>
        </section>
      )}
    </div>
  )
}
