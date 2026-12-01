import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import SplitText from '../../../shared/components/SplitText'
import { Reveal } from '../../../shared/components/Reveal'
import hero from '../../../shared/assets/hero-slanted.avif'

export default function HeroSection() {
  const reduceMotion = useReducedMotion()

  return (
    <section
      dir="rtl"
      className="home-hero relative isolate grid grid-cols-1 overflow-hidden bg-navy text-white lg:grid-cols-2"
    >
      <div className="hero-copy relative z-10 order-1 flex flex-col justify-center text-right">
        <Reveal>
          <p className="mb-3 text-sm font-extrabold text-teal sm:text-base">
            صناديق ذكية قابلة لإعادة الاستخدام
          </p>
        </Reveal>

        <h1 className="hero-title font-extrabold">
          <SplitText text="انتقل لبيتك الجديد" delay={0.12} />
          <span className="block">
            <SplitText text="بكل سهولة!" className="text-coral" delay={0.42} />
          </span>
        </h1>

        <Reveal delay={0.65}>
          <p className="hero-description mt-4 max-w-xl text-sm leading-8 text-white/90 sm:text-base">
            نؤجر لك صناديق بلاستيكية ذكية مزودة برمز QR، مع فريق نقل وتغليف
            متكامل ينظم أغراضك من الباب للباب.
          </p>
        </Reveal>

        <Reveal delay={0.8} className="hero-actions mt-6 flex flex-wrap gap-3">
          <Link to="/book" className="btn-coral min-w-0">
            احسب عرض سعرك الآن
          </Link>
          <Link to="/book" className="btn min-w-0 border border-white/80 text-white hover:bg-white/10">
            استكشف الباقات
          </Link>
        </Reveal>

        <Reveal
          delay={0.95}
          className="hero-quote mt-6 max-w-md rounded-xl bg-cream p-4 text-navy"
        >
          <b className="block text-lg font-extrabold sm:text-xl">
            صندوق واحد... استخدامات كثيرة
          </b>
          <p className="mt-1 text-xs sm:text-sm">أغراضك مرتبة، ومكانك الجديد جاهز.</p>
        </Reveal>
      </div>

      <div className="hero-media relative order-2 min-h-[260px] overflow-hidden bg-navy sm:min-h-[360px] lg:order-2">
        <motion.img
          src={hero}
          alt="فريق من إلى ينقل الصناديق أمام المنزل"
          className="hero-image absolute inset-0 h-full w-full object-cover"
          style={{
            objectPosition: 'center center',
            clipPath: 'polygon(0 0, 72% 0, 100% 100%, 0 100%)',
          }}
          initial={reduceMotion ? false : { opacity: 0, x: -28, scale: 1.035 }}
          animate={reduceMotion ? undefined : { opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.9, ease: 'easeOut', delay: 0.15 }}
        />
      </div>
    </section>
  )
}
