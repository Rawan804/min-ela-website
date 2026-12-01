import { Box, Check, Leaf, ShieldCheck } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { Reveal, StaggerGroup, StaggerItem } from '../../../shared/components/Reveal'

export default function BookingAside() {
  const reduceMotion = useReducedMotion()

  return (
    <aside dir="rtl" className="flex flex-col gap-3 text-navy">
      <Reveal className="rounded-2xl bg-[#f4f5f3] p-4 sm:p-5">
        <div className="grid size-10 place-items-center rounded-full border border-[#d9ded8] bg-white/60 text-navy">
          <Leaf size={18} strokeWidth={1.7} />
        </div>

        <p className="mt-4 text-[0.68rem] font-medium text-navy/55">
          نقلة أخفّ عليك وعلى البيئة
        </p>
        <h2 className="mt-2 text-xl font-extrabold leading-relaxed sm:text-2xl">
          صناديق أذكى.
          <br />
          بدايات أريح.
        </h2>
        <p className="mt-3 text-xs leading-6 text-navy/55">
          صناديق بلاستيكية ذكية قابلة لإعادة الاستخدام، تساعدك رموز QR على معرفة
          محتوياتها بسهولة.
        </p>

        <div className="my-4 h-px bg-[#dce1dc]" />

        <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-3" dir="ltr">
          <motion.div
            aria-hidden="true"
            animate={reduceMotion ? undefined : { y: [0, -3, 0] }}
            transition={{ duration: 3.5, ease: 'easeInOut', repeat: Infinity }}
            className="grid place-items-center text-navy"
          >
            <Box size={46} strokeWidth={1.8} />
          </motion.div>

          <StaggerGroup className="grid gap-2" dir="rtl" gap={0.08}>
            <StaggerItem className="flex items-start gap-2 text-[0.7rem] leading-5 text-navy/80">
              <Check size={14} className="mt-1 shrink-0" />
              <span>تعرّف محتوى كل صندوق عبر QR</span>
            </StaggerItem>
            <StaggerItem className="flex items-start gap-2 text-[0.7rem] leading-5 text-navy/80">
              <Check size={14} className="mt-1 shrink-0" />
              <span>صناديق قابلة لإعادة الاستخدام</span>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </Reveal>

      <Reveal delay={0.12} className="rounded-xl border border-[#e7e2d9] bg-white/45 p-4">
        <h3 className="flex items-center gap-2 text-xs font-extrabold">
          <ShieldCheck size={16} strokeWidth={1.8} />
          راحة بالك جزء من الخدمة
        </h3>
        <p className="mt-2 text-[0.7rem] leading-6 text-navy/65">
          شروط واضحة وضمان مسترد للصناديق، والدفع نقداً عند التنفيذ.
        </p>
      </Reveal>

      <Reveal delay={0.2} className="px-2 text-[0.65rem] leading-5 text-navy/50">
        تفاصيل واضحة من اختيار الخدمة وحتى اكتمال نقلتك.
      </Reveal>
    </aside>
  )
}
