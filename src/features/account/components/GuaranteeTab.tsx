import { useState } from 'react'
import type { OrderBundle } from '../types/account.types'
import { formatMoney, formatNumber, toArabicDigits } from '../utils/format'
import { GUARANTEE_LABELS, GUARANTEE_NOTES, guaranteeAmount, guaranteeState } from '../utils/orders'
import GuaranteeTermsDialog from './GuaranteeTermsDialog'
import { EmptyState } from './StateViews'

function GuaranteeCard({ bundle }: { bundle: OrderBundle }) {
  const { detail, deposit } = bundle
  const [open, setOpen] = useState(false)
  if (!deposit) return null
  const state = guaranteeState(deposit, detail)
  const boxes = detail.boxesSummary
  const note = [
    boxes ? `أعيد ${toArabicDigits(boxes.returned)} من ${toArabicDigits(boxes.total)} صندوقًا.` : null,
    Number(deposit.deductions) > 0 ? `تم خصم ${formatMoney(deposit.deductions, deposit.currencyCode)} من الضمان.` : null,
    GUARANTEE_NOTES[state],
  ].filter(Boolean).join(' ')
  return (
    <section className="acc-guarantee" aria-labelledby={`acc-gua-${detail.id}`}>
      <div className="acc-guarantee__body">
        <h2 id={`acc-gua-${detail.id}`} className="acc-card__title">ضمان الصناديق · الطلب <bdi>{formatNumber(detail.orderNumber)}</bdi></h2>
        <p className="acc-guarantee__status">{formatMoney(guaranteeAmount(deposit, state), deposit.currencyCode)} · {GUARANTEE_LABELS[state]}</p>
        <p className="acc-guarantee__note">{note}</p>
      </div>
      <button type="button" className="acc-btn acc-btn--outline" onClick={() => setOpen(true)}>عرض شروط الضمان</button>
      {open && <GuaranteeTermsDialog deposit={deposit} onClose={() => setOpen(false)} />}
    </section>
  )
}

/** One card per order that has a deposit; orders without one are simply not listed. */
export default function GuaranteeTab({ bundles }: { bundles: OrderBundle[] }) {
  const withDeposit = bundles.filter((b) => b.deposit)
  if (!withDeposit.length) {
    return <EmptyState title="لا يوجد ضمان على طلباتك" message="يظهر ضمان الصناديق هنا عند تأجير صناديق ضمن طلبك." action={{ to: '/book', label: 'تصفّح الخدمات' }} />
  }
  return <>{withDeposit.map((b) => <GuaranteeCard key={b.detail.id} bundle={b} />)}</>
}
