import { downloadDocument } from '../utils/download'
import { formatMoney } from '../utils/format'
import { INVOICE_STATE_LABELS, type DocumentRow } from '../utils/orders'
import { formatNumber } from '../utils/format'

function Download({ url, label, fileName, tone }: { url?: string | null; label: string; fileName: string; tone: 'navy' | 'outline' }) {
  // No link from the API → show a plain status instead of a dead button.
  if (!url) return <span className="acc-doc-missing">{label.replace('تحميل', '')} غير متاح للتحميل</span>
  return <button type="button" className={`acc-btn acc-btn--${tone}`} onClick={() => downloadDocument(url, fileName)}>{label}</button>
}

export default function InvoicesTable({ rows }: { rows: DocumentRow[] }) {
  return (
    <div className="acc-table" role="table" aria-label="الفواتير وإيصالات الدفع">
      <div className="acc-table__head" role="row">
        <span role="columnheader">المستند</span><span role="columnheader">المبلغ</span><span role="columnheader">الحالة</span><span role="columnheader" className="acc-table__action-head">الإجراء</span>
      </div>
      {rows.map((row) => (
        <div key={row.key} className="acc-table__row" role="row">
          <span role="cell" data-label="المستند" className="acc-table__doc">{row.title}</span>
          <span role="cell" data-label="المبلغ" className="acc-table__amount">{formatMoney(row.amount, row.currencyCode)}</span>
          <span role="cell" data-label="الحالة" className="acc-table__state">
            {INVOICE_STATE_LABELS[row.state]}{row.state === 'PAID' && row.receiptNumber ? ` · إيصال ${formatNumber(row.receiptNumber)}` : ''}
          </span>
          <span role="cell" data-label="الإجراء" className="acc-table__actions">
            {row.invoice && <Download url={row.invoice.downloadUrl} label="تحميل الفاتورة" tone="navy" fileName={`${row.invoice.invoiceNumber}.pdf`} />}
            {row.receipt && <Download url={row.receipt.downloadUrl} label="تحميل الإيصال" tone="outline" fileName={`${row.receipt.receiptNumber ?? row.receipt.id}.pdf`} />}
          </span>
        </div>
      ))}
    </div>
  )
}
