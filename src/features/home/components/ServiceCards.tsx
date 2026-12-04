import { Link } from 'react-router-dom'
import { StaggerGroup, StaggerItem } from '../../../shared/components/Reveal'
import { cardHover } from '../../../shared/animations/variants'
import { useServices } from '../../catalog/hooks/useCatalog'
import { serviceIdFromSlug } from '../../booking/constants'
import { CardSkeleton } from '../../../shared/components/LoadingSkeletons'

export default function ServiceCards() {
  const services = useServices()
  const items = (services.data ?? []).flatMap((service) => {
    const id = serviceIdFromSlug(service.slug)
    return id ? [{ service, id }] : []
  })

  return (
    <section dir="rtl" className="service-strip relative z-10 mx-auto">
      {items.length > 0 ? (
        <StaggerGroup className="service-strip-inner grid grid-cols-1 bg-cream shadow-md sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ service, id }, i) => (
            <StaggerItem
              key={service.id}
              whileHover={cardHover}
              className="service-card text-center transition-colors hover:bg-cream"
            >
              <span className="block text-3xl font-extrabold text-coral">{i + 1}</span>
              <h3 className="mt-2 text-lg font-extrabold">{service.nameAr}</h3>
              <p className="mt-2 text-xs leading-6">{service.description}</p>
              <Link to={`/book/${id}`} className="mt-3 inline-block text-sm font-bold">
                ← اكتشف الخدمة
              </Link>
            </StaggerItem>
          ))}
          {services.isError && <p role="alert" className="col-span-full p-5 text-center text-sm text-coral">تعذر تحديث الخدمات من الخادم. <button type="button" className="underline" onClick={() => void services.refetch()}>إعادة المحاولة</button></p>}
        </StaggerGroup>
      ) : (
        <div className="service-strip-inner grid grid-cols-1 bg-cream shadow-md sm:grid-cols-2 lg:grid-cols-4">
          {services.isPending && (
            <div role="status" aria-label="جارٍ تحميل الخدمات" className="col-span-full grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => <CardSkeleton key={index} lines={2} />)}
            </div>
          )}
          {services.isError && <p role="alert" className="col-span-full p-5 text-center text-sm text-coral">تعذر تحميل الخدمات من الخادم. <button type="button" className="underline" onClick={() => void services.refetch()}>إعادة المحاولة</button></p>}
          {services.isSuccess && <p role="status" className="col-span-full p-5 text-center text-sm">لا توجد خدمات منشورة حالياً.</p>}
        </div>
      )}
    </section>
  )
}
