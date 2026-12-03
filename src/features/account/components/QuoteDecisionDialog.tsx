import { useRef, useState } from 'react'
import { describeError } from '../api/apiError'
import { useAccountActions } from '../hooks/useAccountActions'
import type { AccountQuote, OrderDetail } from '../types/account.types'
import { formatMoney, formatNumber } from '../utils/format'
import { newIdempotencyKey } from '../utils/ids'
import Modal from './Modal'

interface Props { order: OrderDetail; quote: AccountQuote; kind: 'accept' | 'reject'; onClose: () => void }

/** One confirmation dialog for accepting or rejecting ANY offer (main or alternative). */
export default function QuoteDecisionDialog({ order, quote, kind, onClose }: Props) {
  const { acceptAsync, rejectAsync, isAccepting, isRejecting } = useAccountActions()
  const [consent, setConsent] = useState(false)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const key = useRef(newIdempotencyKey()) // same key if the user retries after a network failure
  const busy = isAccepting || isRejecting
  const accepting = kind === 'accept'
  const alternative = quote.relation === 'ALTERNATIVE'

  const submit = async () => {
    setError(null)
    try {
      if (accepting) await acceptAsync({ order, quote, idempotencyKey: key.current })
      else await rejectAsync({ order, quote, reason: reason.trim() || undefined })
      onClose()
    } catch (e) { setError(describeError(e)) }
  }

  return (
    <Modal title={accepting ? 'تأكيد قبول العرض' : alternative ? 'رفض العرض البديل' : 'رفض العرض وطلب عروض بديلة'} onClose={onClose} busy={busy}>
      <dl className="acc-modal__summary">
        <div><dt>العرض</dt><dd>{quote.title ?? 'عرض السعر'} <bdi>{formatNumber(quote.quoteNo)}</bdi></dd></div>
        <div><dt>قيمة العرض</dt><dd className="acc-modal__amount">{formatMoney(quote.grandTotal, quote.currencyCode)}</dd></div>
      </dl>
      {accepting ? (
        <>
          <p className="acc-modal__text">بعد التأكيد يُعتمد هذا العرض ويتحول طلبك إلى طلب مؤكد. لا يتم إرسال القبول قبل موافقتك الصريحة أدناه.</p>
          <label className="acc-check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>أوافق على هذا العرض بقيمته وشروطه.</span></label>
        </>
      ) : (
        <>
          <p className="acc-modal__text">{alternative ? 'سيُزال هذا العرض من الخيارات المتاحة، وتبقى بقية العروض وطلبك كما هي.' : 'رفض العرض لا يعني إلغاء الطلب. سيبقى طلبك نشطًا وبياناته محفوظة، ويمكنك مراجعة العروض البديلة.'}</p>
          <label className="acc-label" htmlFor="acc-reject-reason">سبب الرفض (اختياري)</label>
          <textarea id="acc-reject-reason" className="acc-input acc-textarea" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
        </>
      )}
      {error && <p className="acc-modal__error" role="alert">{error}</p>}
      <div className="acc-modal__actions">
        <button type="button" className={`acc-btn ${accepting ? 'acc-btn--coral' : 'acc-btn--navy'}`} onClick={submit} disabled={busy || (accepting && !consent)}>
          {busy ? 'جارٍ الإرسال...' : accepting ? 'تأكيد القبول' : 'تأكيد الرفض'}
        </button>
        <button type="button" className="acc-btn acc-btn--outline" onClick={onClose} disabled={busy}>العودة</button>
      </div>
    </Modal>
  )
}
