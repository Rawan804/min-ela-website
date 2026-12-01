import { CalendarDays, Clock3, Package } from 'lucide-react'
import { useBookingStore } from '../../../app/store/useBookingStore'
import { getLocalDateValue } from '../utils/bookingSchedule'

export default function BoxScheduleSection() {
  const schedule = useBookingStore((state) => state.boxSchedule)
  const setSchedule = useBookingStore((state) => state.setBoxSchedule)
  const today = getLocalDateValue()

  return (
    <section className="card">
      <h2 className="text-xl font-extrabold">مواعيد الصناديق</h2>
      <p className="mt-2 text-sm leading-6 text-navy/65">
        اختر متى تصلك الصناديق ومتى نرجع لاستلامها.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <fieldset className="min-w-0 rounded-2xl border border-navy/10 bg-cream/60 p-4">
          <legend className="sr-only">موعد وصول الصناديق</legend>
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-coral shadow-sm">
              <Package size={20} />
            </span>
            <div>
              <h3 className="font-extrabold">موعد وصول الصناديق</h3>
              <p className="mt-1 text-xs text-navy/55">متى بدك توصلك؟</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="min-w-0">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-navy/70">
                <CalendarDays size={14} />
                التاريخ
              </span>
              <input
                type="date"
                min={today}
                value={schedule.deliveryDate}
                onChange={(event) => setSchedule({ ...schedule, deliveryDate: event.target.value })}
                className="field min-w-0 px-3"
                aria-label="تاريخ وصول الصناديق"
              />
            </label>
            <label className="min-w-0">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-navy/70">
                <Clock3 size={14} />
                الوقت
              </span>
              <input
                type="time"
                value={schedule.deliveryTime}
                onChange={(event) => setSchedule({ ...schedule, deliveryTime: event.target.value })}
                className="field min-w-0 px-3"
                aria-label="وقت وصول الصناديق"
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="min-w-0 rounded-2xl border border-navy/10 bg-cream/60 p-4">
          <legend className="sr-only">موعد استرجاع الصناديق</legend>
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-teal shadow-sm">
              <Package size={20} />
            </span>
            <div>
              <h3 className="font-extrabold">موعد استرجاع الصناديق</h3>
              <p className="mt-1 text-xs text-navy/55">متى بدك نرجع ناخدها؟</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="min-w-0">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-navy/70">
                <CalendarDays size={14} />
                التاريخ
              </span>
              <input
                type="date"
                min={schedule.deliveryDate || today}
                value={schedule.returnDate}
                onChange={(event) => setSchedule({ ...schedule, returnDate: event.target.value })}
                className="field min-w-0 px-3"
                aria-label="تاريخ استرجاع الصناديق"
              />
            </label>
            <label className="min-w-0">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-navy/70">
                <Clock3 size={14} />
                الوقت
              </span>
              <input
                type="time"
                value={schedule.returnTime}
                onChange={(event) => setSchedule({ ...schedule, returnTime: event.target.value })}
                className="field min-w-0 px-3"
                aria-label="وقت استرجاع الصناديق"
              />
            </label>
          </div>
        </fieldset>
      </div>
    </section>
  )
}
