import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toArabicDigits } from '../../booking/utils/bookingSchedule'
import type { Quote } from '../types/quote.types'
import { formatDateTime } from '../utils/orderLabels'
import { formatQuoteMoney, isQuoteExpired, quoteStatusLabel } from '../utils/quoteFormat'

/** عرض سعر واحد في قائمة عروض الطلب. المبلغ والعملة والصلاحية من الباك كما هي. */
export default function QuoteCard({ quote }: { quote: Quote }) {
  const expired = quote.status === 'ACTIVE' && isQuoteExpired(quote.expiresAt)
  const dim = quote.status !== 'ACTIVE' || expired
  return (
    <article className="card mt-3 border border-navy/5 shadow-sm" dir="rtl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-navy/55">عرض السعر رقم {toArabicDigits(quote.quoteNo)}</p>
          <p className="mt-1 text-xl font-extrabold">{formatQuoteMoney(quote.grandTotal, quote.currencyCode)}</p>
        </div>
        <span className={`rounded-full px-4 py-1.5 text-sm font-bold ${dim ? 'bg-sand text-navy' : 'bg-teal/25 text-navy'}`}>
          {expired ? 'انتهت صلاحيته' : quoteStatusLabel(quote.status)}
        </span>
      </div>
      <p className="mt-3 text-sm text-navy/60">
        {quote.status === 'ACTIVE' && !expired ? 'صالح حتى' : 'تاريخ الصلاحية'}: {formatDateTime(quote.expiresAt)}
      </p>
      <div className="mt-4">
        <Link to={`/orders/${encodeURIComponent(quote.orderId)}/quotes/${encodeURIComponent(quote.id)}`} className="btn-light inline-flex gap-2">
          عرض التفاصيل <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
