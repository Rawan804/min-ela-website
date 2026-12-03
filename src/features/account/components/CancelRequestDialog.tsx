import { useRef, useState } from 'react'
import { describeError } from '../api/apiError'
import { useAccountActions } from '../hooks/useAccountActions'
import type { OrderDetail } from '../types/account.types'
import { formatNumber } from '../utils/format'
import { newIdempotencyKey } from '../utils/ids'
import Modal from './Modal'

const MIN_REASON = 3

export default function CancelRequestDialog({ order, onClose }: { order: OrderDetail; onClose: () => void }) {
  const { cancelAsync, isCancelling } = useAccountActions()
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const key = useRef(newIdempotencyKey())
  const valid = reason.trim().length >= MIN_REASON

  const submit = async () => {
    setError(null)
    try { await cancelAsync({ order, reason: reason.trim(), idempotencyKey: key.current }); onClose() } catch (e) { setError(describeError(e)) }
  }

  return (
    <Modal title="تأكيد إلغاء الطلب" onClose={onClose} busy={isCancelling}>
      <p className="acc-modal__text">أنت على وشك إلغاء طلب {order.service.nameAr} <bdi>{formatNumber(order.orderNumber)}</bdi>.</p>
      <p className="acc-modal__warning">قد لا يمكن التراجع عن الإلغاء، وقد تنطبق سياسة الإلغاء المعتمدة. إذا كنت تريد فقط تغيير السعر فارفض العرض بدل إلغاء الطلب.</p>
      <label className="acc-label" htmlFor="acc-cancel-reason">سبب الإلغاء (مطلوب)</label>
      <textarea id="acc-cancel-reason" className="acc-input acc-textarea" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} aria-required="true" />
      {error && <p className="acc-modal__error" role="alert">{error}</p>}
      <div className="acc-modal__actions">
        <button type="button" className="acc-btn acc-btn--coral" onClick={submit} disabled={!valid || isCancelling}>{isCancelling ? 'جارٍ الإلغاء...' : 'تأكيد الإلغاء'}</button>
        <button type="button" className="acc-btn acc-btn--outline" onClick={onClose} disabled={isCancelling}>العودة</button>
      </div>
    </Modal>
  )
}
