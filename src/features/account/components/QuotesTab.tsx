import { useState } from 'react'
import type { OrderBundle } from '../types/account.types'
import { groupQuotes } from '../utils/orders'
import AlternativeOffers from './AlternativeOffers'
import CancelRequestCard from './CancelRequestCard'
import CancelRequestDialog from './CancelRequestDialog'
import { EmptyState } from './StateViews'
import PriceOffers from './PriceOffers'
import QuoteDecisionDialog from './QuoteDecisionDialog'

export default function QuotesTab({ bundle }: { bundle: OrderBundle }) {
  const { detail: order, quotes } = bundle
  const [decision, setDecision] = useState<{ kind: 'accept' | 'reject'; quoteId: string } | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const { primary, alternatives, rejectedPrimary } = groupQuotes(quotes)
  // Always read the freshest copy of the offer: a 409 refetch must not leave the dialog holding a stale requestHash.
  const decisionQuote = decision ? quotes.find((q) => q.id === decision.quoteId) : undefined
  const showAlternatives = alternatives.length > 0 || rejectedPrimary // never shown "for no reason"

  return (
    <>
      <div className="acc-offers-row">
        {primary
          ? <PriceOffers order={order} quote={primary} onDecide={(kind, quote) => setDecision({ kind, quoteId: quote.id })} />
          : <EmptyState title="لا توجد عروض أسعار لهذا الطلب بعد" message={order.status === 'AWAITING_INSPECTION' ? 'يظهر عرض السعر هنا بعد إتمام المعاينة.' : 'سيظهر عرض السعر هنا فور إصداره.'} />}
        <CancelRequestCard order={order} onCancel={() => setCancelling(true)} />
      </div>
      {showAlternatives && <AlternativeOffers order={order} alternatives={alternatives} onDecide={(kind, quote) => setDecision({ kind, quoteId: quote.id })} />}
      {decision && decisionQuote && <QuoteDecisionDialog order={order} quote={decisionQuote} kind={decision.kind} onClose={() => setDecision(null)} />}
      {cancelling && <CancelRequestDialog order={order} onClose={() => setCancelling(false)} />}
    </>
  )
}
