import type { AccountQuote, OrderDetail } from '../types/account.types'
import { formatDate, formatMoney, formatNumber } from '../utils/format'
import { canDecide } from '../utils/orders'

export type DecisionHandler = (kind: 'accept' | 'reject', quote: AccountQuote) => void

const STATUS_LABELS: Record<Exclude<AccountQuote['status'], 'ACTIVE'>, string> = {
  ACCEPTED: 'تم قبول العرض', REJECTED: 'تم رفض العرض', EXPIRED: 'انتهت صلاحية العرض', SUPERSEDED: 'حلّ محله عرض آخر',
}
const STATUS_NOTES: Record<Exclude<AccountQuote['status'], 'ACTIVE'>, string> = {
  ACCEPTED: 'تم اعتماد هذا العرض وتأكيد طلبك.',
  REJECTED: 'رفض عرض السعر لا يلغي الطلب؛ يبقى طلبك نشطًا ويُفتح قسم العروض البديلة.',
  EXPIRED: 'انتهت صلاحية العرض. سنوافيك بعرض محدّث.',
  SUPERSEDED: 'لم يعد هذا العرض متاحًا للقرار.',
}

/** The main offer of an order. Decisions are delegated to the shared dialog via `onDecide`. */
export default function PriceOffers({ order, quote, onDecide }: { order: OrderDetail; quote: AccountQuote; onDecide: DecisionHandler }) {
  const active = quote.status === 'ACTIVE'
  const canAccept = canDecide(quote, order, 'ACCEPT')
  const canReject = canDecide(quote, order, 'REJECT')
  const description = quote.agreementSummary ?? quote.lines.filter((l) => l.lineType === 'BASE').map((l) => l.description).join(' · ')
  const doneStatus = active ? null : quote.status
  return (
    <section className="acc-card acc-offers" aria-labelledby="acc-offers-title">
      <header className="acc-card__head">
        <div>
          <h2 id="acc-offers-title" className="acc-card__title">عروض الأسعار</h2>
          <p className="acc-card__sub">{quote.title ?? 'عرض السعر'} <bdi>{formatNumber(quote.quoteNo)}</bdi>{active && ` صالح حتى ${formatDate(quote.expiresAt)}`}</p>
        </div>
        {doneStatus && <span className={`acc-chip acc-chip--${doneStatus === 'ACCEPTED' ? 'active' : 'done'}`}>{STATUS_LABELS[doneStatus as Exclude<AccountQuote['status'], 'ACTIVE'>]}</span>}
      </header>
      <p className="acc-offers__price">{formatMoney(quote.grandTotal, quote.currencyCode)}</p>
      {description && <p className="acc-offers__desc">{description}</p>}
      {active && (
        <div className="acc-offers__actions">
          <button type="button" className="acc-btn acc-btn--coral" disabled={!canAccept} onClick={() => onDecide('accept', quote)}>قبول العرض</button>
          <button type="button" className="acc-btn acc-btn--outline" disabled={!canReject} onClick={() => onDecide('reject', quote)}>رفض وطلب عروض بديلة</button>
        </div>
      )}
      <p className="acc-offers__note">{active ? 'رفض عرض السعر لا يلغي الطلب؛ يبقى طلبك نشطًا ويُفتح قسم العروض البديلة.' : STATUS_NOTES[quote.status as Exclude<AccountQuote['status'], 'ACTIVE'>]}</p>
    </section>
  )
}
