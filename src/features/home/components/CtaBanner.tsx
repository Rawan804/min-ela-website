import { Link } from 'react-router-dom'
import { Reveal } from '../../../shared/components/Reveal'

export default function CtaBanner() {
  return (
    <section dir="rtl" className="cta-banner bg-coral text-white">
      <Reveal className="cta-banner-inner mx-auto flex flex-wrap items-center justify-between gap-5">
        <div>
          <h2 className="text-2xl font-extrabold sm:text-3xl">جاهز لبدايتك الجديدة؟</h2>
          <p className="mt-2 text-sm sm:text-base">دع ترتيب النقلة علينا... واستمتع بوصولك.</p>
        </div>
        <Link to="/book" className="btn-light">خلّينا نخطط نقلتك</Link>
      </Reveal>
    </section>
  )
}
