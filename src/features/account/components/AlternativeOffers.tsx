import type { AccountQuote, OrderDetail } from '../types/account.types'
import { formatDayMonth, formatMoney } from '../utils/format'
import { canDecide } from '../utils/orders'
import type { DecisionHandler } from './PriceOffers'

function OfferCard({ order, quote, onDecide }: { order: OrderDetail; quote: AccountQuote; onDecide: DecisionHandler }) {
  const meta = [quote.proposedWindow ? formatDayMonth(quote.proposedWindow.startAt) : null, quote.agreementSummary].filter(Boolean).join(' · ')
  return (
    <article className="acc-alt">
      <h3 className="acc-alt__title">{quote.title ?? 'عرض بديل'}</h3>
      <p className="acc-alt__price">{formatMoney(quote.grandTotal, quote.currencyCode)}</p>
      {meta && <p className="acc-alt__meta">{meta}</p>}
      <div className="acc-alt__actions">
        <button type="button" className="acc-btn acc-btn--navy" disabled={!canDecide(quote, order, 'ACCEPT')} onClick={() => onDecide('accept', quote)}>قبول</button>
        <button type="button" className="acc-btn acc-btn--outline" disabled={!canDecide(quote, order, 'REJECT')} onClick={() => onDecide('reject', quote)}>رفض</button>
      </div>
    </article>
  )
}

export default function AlternativeOffers({ order, alternatives, onDecide }: { order: OrderDetail; alternatives: AccountQuote[]; onDecide: DecisionHandler }) {
  return (
    <section className="acc-card acc-alts" aria-labelledby="acc-alts-title">
      <h2 id="acc-alts-title" className="acc-card__title">عروض بديلة</h2>
      <p className="acc-card__sub">تظهر بعد رفض العرض · أمثلة لخيارات يمكن مراجعتها دون إلغاء الطلب.</p>
      {alternatives.length === 0
        ? <p className="acc-alts__empty">لا توجد عروض بديلة حاليًا. سنوافيك بها فور إعدادها من فريقنا، وطلبك يبقى نشطًا.</p>
        : <div className="acc-alts__grid">{alternatives.map((q) => <OfferCard key={q.id} order={order} quote={q} onDecide={onDecide} />)}</div>}
    </section>
  )
}
