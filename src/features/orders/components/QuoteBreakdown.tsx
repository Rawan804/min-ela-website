import { toArabicDigits } from '../../booking/utils/bookingSchedule'
import type { Quote } from '../types/quote.types'
import { formatDecimal, formatQuoteMoney, isZeroAmount, PRICING_UNIT_LABELS, QUOTE_LINE_TYPE_LABELS } from '../utils/quoteFormat'

/** بنود العرض وإجمالياته كما حسبها الباك. لا يُحسب أي مبلغ هنا ولا يُثبَّت أي رقم (ضريبة أو غيرها). */
export default function QuoteBreakdown({ quote }: { quote: Quote }) {
  const money = (value: string) => formatQuoteMoney(value, quote.currencyCode)
  const totals: Array<{ label: string; value: string; always?: boolean; strong?: boolean }> = [
    { label: 'المجموع الفرعي', value: quote.subtotal, always: true },
    { label: 'رسوم إضافية', value: quote.surchargeTotal },
    { label: 'الخصومات', value: quote.discountTotal },
    { label: 'الضريبة', value: quote.taxTotal, always: true },
    { label: 'إجمالي الخدمة', value: quote.serviceTotal },
    { label: 'الضمان', value: quote.depositTotal },
  ]
  const lines = [...quote.lines].sort((a, b) => a.lineNo - b.lineNo)
  return (
    <>
      <h3 className="mt-5 text-lg font-extrabold">بنود العرض</h3>
      {lines.length === 0 ? (
        <p className="mt-2 text-sm text-navy/60">لا توجد بنود مفصّلة لهذا العرض.</p>
      ) : (
        <ul className="mt-2 space-y-2 text-sm">
          {lines.map((line) => (
            <li key={line.id} className="rounded-xl bg-cream px-5 py-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold">{line.description}</p>
                  <p className="mt-0.5 text-xs text-navy/55">
                    {QUOTE_LINE_TYPE_LABELS[line.lineType] ?? line.lineType}
                    {line.quantity ? ` · الكمية ${formatDecimal(line.quantity)}` : ''}
                    {line.unitPrice ? ` × ${money(line.unitPrice)}` : ''}
                    {line.pricingUnit ? ` (${PRICING_UNIT_LABELS[line.pricingUnit] ?? line.pricingUnit})` : ''}
                  </p>
                </div>
                <b>{money(line.lineTotal)}</b>
              </div>
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-4 space-y-2 text-sm">
        {totals.filter((row) => row.always || !isZeroAmount(row.value)).map((row) => (
          <div key={row.label} className="flex justify-between rounded-xl bg-cream px-5 py-2">
            <dt>{row.label}</dt>
            <dd className="font-bold">{money(row.value)}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 flex flex-wrap justify-between gap-2 rounded-2xl bg-navy px-5 py-4 text-white">
        <b>الإجمالي النهائي</b>
        <b>{money(quote.grandTotal)}</b>
      </div>
      <p className="mt-2 text-xs text-navy/55">رقم نسخة الطلب المعتمدة في العرض: {toArabicDigits(quote.baseOrderVersion)}</p>
    </>
  )
}
