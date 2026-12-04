import { motion, useReducedMotion } from 'framer-motion'
import { Reveal } from '../../../shared/components/Reveal'
import hero from '../../../shared/assets/hero-slanted.avif'

export default function TailoredServiceSection() {
  const reduceMotion = useReducedMotion()

  return (
    <section dir="rtl" className="tailored-section grid grid-cols-1 md:grid-cols-2">
      <Reveal className="tailored-copy flex flex-col justify-center">
        <h2 className="text-3xl font-extrabold sm:text-4xl">خدمة على مقاس نقلتك</h2>
        <p className="mt-4 text-base leading-8 sm:text-lg">
        اختر ما تحتاجه لنقل منزلك أو مكتبك، واستفيد من خدمة التخزين المؤقت عند الحاجة
        </p>
      </Reveal>
      <Reveal delay={0.12} className="tailored-media overflow-hidden">
        <motion.img
          src={hero}
          alt="صناديق النقل أمام منزل"
          className="section-photo h-full w-full object-cover"
          loading="lazy"
          initial={reduceMotion ? false : { scale: 1.07 }}
          whileInView={reduceMotion ? undefined : { scale: 1.015 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </Reveal>
    </section>
  )
}
