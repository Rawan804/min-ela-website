import type { OrderBundle } from '../types/account.types'
import { formatDate, formatNumber } from '../utils/format'
import { buildDocumentRows, isTerminal } from '../utils/orders'
import InvoicesTable from './InvoicesTable'
import { EmptyState } from './StateViews'

/** Documents of every order, newest first. Each card names the order it belongs to. */
export default function InvoicesTab({ bundles }: { bundles: OrderBundle[] }) {
  const cards = bundles
    .map((b) => ({ bundle: b, rows: buildDocumentRows(b.invoices, b.receipts) }))
    .filter((c) => c.rows.length > 0)

  if (!cards.length) {
    return <EmptyState title="لا توجد فواتير أو إيصالات بعد" message="تظهر مستنداتك هنا بعد إصدار الفاتورة أو تسجيل أول دفعة على طلبك." action={{ to: '/book', label: 'تصفّح الخدمات' }} />
  }
  return (
    <>
      {cards.map(({ bundle, rows }) => {
        const { detail } = bundle
        const issued = [...bundle.invoices.map((i) => i.issuedAt), ...bundle.receipts.map((r) => r.paidAt)].filter(Boolean).sort().pop() ?? detail.updatedAt
        return (
          <section key={detail.id} className="acc-card acc-invoices" aria-labelledby={`acc-inv-${detail.id}`}>
            <h2 id={`acc-inv-${detail.id}`} className="acc-card__title">الفواتير وإيصالات الدفع</h2>
            <p className="acc-card__sub">مستندات الطلب {isTerminal(detail.status) ? 'السابق ' : ''}<bdi>{formatNumber(detail.orderNumber)}</bdi> · {formatDate(issued)}</p>
            <InvoicesTable rows={rows} />
          </section>
        )
      })}
    </>
  )
}
