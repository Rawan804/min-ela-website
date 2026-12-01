import { Calculator, Minus, Plus } from 'lucide-react'
import { useBookingStore } from '../../../app/store/useBookingStore'

export default function BoxQuantitySection() {
  const boxCount = useBookingStore((state) => state.boxCount)
  const mode = useBookingStore((state) => state.boxCountMode)
  const setBoxCount = useBookingStore((state) => state.setBoxCount)
  const setMode = useBookingStore((state) => state.setBoxCountMode)

  return (
    <div className="mt-4">
      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="طريقة تحديد عدد الصناديق">
        <button
          type="button"
          aria-pressed={mode === 'calculator'}
          onClick={() => setMode('calculator')}
          className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
            mode === 'calculator'
              ? 'border-navy bg-navy text-white'
              : 'border-navy/10 bg-cream text-navy hover:border-navy/30'
          }`}
        >
          استخدم الحاسبة (اختياري)
        </button>
        <button
          type="button"
          aria-pressed={mode === 'manual'}
          onClick={() => setMode('manual')}
          className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
            mode === 'manual'
              ? 'border-navy bg-navy text-white'
              : 'border-navy/10 bg-cream text-navy hover:border-navy/30'
          }`}
        >
          أعرف العدد وأدخله يدوياً
        </button>
      </div>

      {mode === 'manual' ? (
        <div className="mt-4 rounded-xl bg-cream p-4">
          <label htmlFor="box-count" className="block text-sm font-bold">
            عدد الصناديق
          </label>
          <p className="mt-1 text-xs leading-5 text-navy/60">
            أدخل العدد المطلوب؛ لا يتم تخمينه أو تغييره تلقائياً.
          </p>
          <div className="mt-3 flex max-w-xs items-center gap-2">
            <button
              type="button"
              aria-label="زيادة عدد الصناديق"
              onClick={() => setBoxCount(boxCount + 1)}
              className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-navy transition hover:bg-sand"
            >
              <Plus size={17} />
            </button>
            <input
              id="box-count"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={boxCount > 0 ? boxCount : ''}
              onChange={(event) => setBoxCount(Number(event.target.value))}
              className="field text-center font-bold"
              placeholder="مثال: 20"
            />
            <button
              type="button"
              aria-label="إنقاص عدد الصناديق"
              onClick={() => setBoxCount(Math.max(0, boxCount - 1))}
              disabled={boxCount <= 0}
              className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-navy transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus size={17} />
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-navy/20 bg-cream/70 p-4">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-navy">
              <Calculator size={20} />
            </span>
            <div>
              <h3 className="text-sm font-extrabold">حاسبة الصناديق قيد الربط</h3>
              <p className="mt-1 text-xs leading-6 text-navy/65">
                المواصفات تحدد خدمة تقدير من النظام، لكن مدخلاتها ومعاملاتها لم تعتمد بعد.
                لن نعرض رقماً تقديرياً غير موثّق.
              </p>
              <button
                type="button"
                onClick={() => setMode('manual')}
                className="mt-2 text-xs font-bold text-coral underline underline-offset-4"
              >
                أدخل العدد يدوياً حالياً
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
