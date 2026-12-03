import { motion, useReducedMotion } from 'framer-motion'
import { Reveal } from '../../../shared/components/Reveal'
import { HOME_STEPS } from '../constants'

export default function StepsSection() {
  const reduceMotion = useReducedMotion()

  return (
    <section className="steps-section mx-auto text-center">
      <Reveal>
        <h2 className="text-2xl font-extrabold sm:text-3xl">
          ثلاث خطوات... وأنت في مكانك الجديد
        </h2>
      </Reveal>
      <div className="home-steps relative mt-7">
        <svg className="home-steps__route home-steps__route--desktop" viewBox="0 0 1000 48" preserveAspectRatio="none" aria-hidden="true">
          <motion.path
            d="M 833 24 H 167"
            pathLength={1}
            strokeDasharray="1"
            initial={reduceMotion ? false : { strokeDashoffset: 1 }}
            whileInView={reduceMotion ? undefined : { strokeDashoffset: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 1.8, ease: 'easeInOut' }}
          />
        </svg>
        <div className="home-steps__list">
          {HOME_STEPS.map(({ title, description }, i) => (
            <motion.article
              key={title}
              className="home-step step-item relative z-10"
              initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.45 }}
              transition={{ duration: 0.55, ease: 'easeOut', delay: reduceMotion ? 0 : i * 0.8 }}
            >
              {i < HOME_STEPS.length - 1 && (
                <motion.span
                  aria-hidden="true"
                  className="home-step__connector"
                  initial={reduceMotion ? false : { scaleY: 0 }}
                  whileInView={reduceMotion ? undefined : { scaleY: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.75, ease: 'easeInOut', delay: reduceMotion ? 0 : i * 0.8 + 0.55 }}
                />
              )}
              <span className="home-step__badge mx-auto grid h-12 w-12 place-items-center rounded-full bg-coral text-xl font-bold text-white">
                {i + 1}
              </span>
              <div className="home-step__copy">
                <h3 className="mt-3 text-xl font-extrabold">{title}</h3>
                <p className="mt-2 text-sm leading-7">{description}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
