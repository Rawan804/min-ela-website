import type { OrderDetail } from '../types/account.types'
import { isTerminal } from '../utils/orders'

/** Side card of the offers row. Cancelling an order is separate from rejecting a price. */
export default function CancelRequestCard({ order, onCancel }: { order: OrderDetail; onCancel: () => void }) {
  const terminal = isTerminal(order.status)
  const canCancel = order.allowedActions.includes('CANCEL')
  const title = order.status === 'CANCELLED' ? 'تم إلغاء الطلب' : terminal ? 'اكتمل طلبك' : 'طلبك لا يزال نشطًا'
  return (
    <aside className="acc-side" aria-labelledby="acc-side-title">
      <h2 id="acc-side-title" className="acc-card__title">{title}</h2>
      {terminal ? (
        <p className="acc-side__text">{order.status === 'CANCELLED' ? 'أُلغي هذا الطلب، ولا توجد إجراءات متاحة عليه.' : 'لا توجد إجراءات متاحة على هذا الطلب.'}</p>
      ) : (
        <>
          <p className="acc-side__text">يمكنك رفض السعر وطلب بديل دون فقدان بيانات الطلب أو موعد المعاينة.</p>
          <p className="acc-side__text">{canCancel ? 'إلغاء الطلب إجراء مستقل، ويحتاج تأكيدًا منك.' : 'لا يمكن إلغاء الطلب في مرحلته الحالية.'}</p>
          <button type="button" className="acc-btn acc-btn--outline acc-side__cancel" onClick={onCancel} disabled={!canCancel}>إلغاء الطلب</button>
        </>
      )}
    </aside>
  )
}
