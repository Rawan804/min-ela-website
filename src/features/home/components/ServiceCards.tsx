import { Link } from 'react-router-dom'
import { StaggerGroup, StaggerItem } from '../../../shared/components/Reveal'
import { cardHover } from '../../../shared/animations/variants'
import { SERVICE_HIGHLIGHTS } from '../constants'

export default function ServiceCards() {
  return (
    <section dir="rtl" className="service-strip relative z-10 mx-auto">
      <StaggerGroup className="service-strip-inner grid grid-cols-1 bg-cream shadow-md sm:grid-cols-2 lg:grid-cols-4">
        {SERVICE_HIGHLIGHTS.map(({ title, description }, i) => (
          <StaggerItem
            key={title}
            whileHover={cardHover}
            className="service-card text-center transition-colors hover:bg-cream"
          >
            <span className="block text-3xl font-extrabold text-coral">{i + 1}</span>
            <h3 className="mt-2 text-lg font-extrabold">{title}</h3>
            <p className="mt-2 text-xs leading-6">{description}</p>
            <Link to="/book" className="mt-3 inline-block text-sm font-bold">
              ← اكتشف الخدمة
            </Link>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  )
}
