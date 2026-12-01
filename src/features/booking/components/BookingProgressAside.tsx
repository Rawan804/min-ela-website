import { Check, CircleHelp } from 'lucide-react'
import { BOOKING_STEPS } from '../constants'

export default function BookingProgressAside() {
  const activeStep = 1

  return (
    <aside className="space-y-3">
      <section className="rounded-2xl bg-navy p-5 text-white sm:p-6">
        <h2 className="text-lg font-extrabold">نقلتك خطوة بخطوة</h2>
        <ol className="mt-5 space-y-4">
          {BOOKING_STEPS.map((step, index) => {
            const isCurrent = index === activeStep
            const isComplete = index < activeStep

            return (
              <li
                key={step}
                aria-current={isCurrent ? 'step' : undefined}
                className={`flex items-center gap-3 text-sm ${
                  isCurrent ? 'font-bold text-teal' : 'text-white/75'
                }`}
              >
                <span
                  className={`grid size-7 shrink-0 place-items-center rounded-full text-xs ${
                    isCurrent
                      ? 'bg-teal text-navy'
                      : isComplete
                        ? 'bg-white/15 text-white'
                        : 'border border-white/30 text-white/70'
                  }`}
                >
                  {isComplete ? <Check size={15} /> : index + 1}
                </span>
                {step}
              </li>
            )
          })}
        </ol>

        <div className="mt-6 border-t border-white/15 pt-5">
          <p className="text-xs text-white/60">الخدمة المختارة</p>
          <p className="mt-1 font-extrabold">تأجير صناديق فقط</p>
        </div>
      </section>

      <section className="rounded-2xl bg-sand p-4 sm:p-5">
        <h3 className="flex items-center gap-2 text-sm font-extrabold">
          <CircleHelp size={17} />
          لست متأكداً من العدد؟
        </h3>
        <p className="mt-2 text-xs leading-6 text-navy/70">
          أدخل العدد الذي تعرفه، أو اختر الحاسبة. لن نخمن العدد قبل اعتماد معادلتها.
        </p>
      </section>
    </aside>
  )
}
