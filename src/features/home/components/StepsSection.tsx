import { Reveal, StaggerGroup, StaggerItem } from '../../../shared/components/Reveal'
import { Package } from 'lucide-react'
import { HOME_STEPS } from '../constants'

export default function StepsSection() {
  return (
    <section className="steps-section mx-auto text-center">
      <Reveal>
        <h2 className="text-2xl font-extrabold sm:text-3xl">
          ثلاث خطوات... وأنت في مكانك الجديد
        </h2>
      </Reveal>
      <StaggerGroup className="relative mt-7 grid gap-7 md:grid-cols-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[16.666%] right-[16.666%] top-6 z-0 hidden border-t-2 border-dashed border-teal md:block"
        />
        <Package
          aria-hidden="true"
          className="pointer-events-none absolute left-1/3 top-6 z-10 hidden h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded bg-cream p-1 text-coral md:block"
        />
        <Package
          aria-hidden="true"
          className="pointer-events-none absolute right-1/3 top-6 z-10 hidden h-7 w-7 translate-x-1/2 -translate-y-1/2 rounded bg-cream p-1 text-coral md:block"
        />
        {HOME_STEPS.map(({ title, description }, i) => (
          <StaggerItem key={title} className="step-item relative z-10">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-coral text-xl font-bold text-white">
              {i + 1}
            </span>
            <h3 className="mt-3 text-xl font-extrabold">{title}</h3>
            <p className="mt-2 text-sm leading-7">{description}</p>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  )
}
