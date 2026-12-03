import { useMemo, useState } from 'react'
import { describeError } from '../api/apiError'
import { useAccountActions } from '../hooks/useAccountActions'
import { useAvailability } from '../hooks/useAvailability'
import type { OrderDetail, Window } from '../types/account.types'
import { dayKey, formatLongDate, formatTimeRange } from '../utils/format'
import Modal from './Modal'

const DAY = 24 * 3600_000

export default function RescheduleDialog({ order, onClose }: { order: OrderDetail; onClose: () => void }) {
  const { rescheduleAsync, isRescheduling } = useAccountActions()
  const tomorrow = useMemo(() => dayKey(new Date(Date.now() + DAY).toISOString()), [])
  const [date, setDate] = useState(tomorrow)
  const [selected, setSelected] = useState<Window | null>(null)
  const [error, setError] = useState<string | null>(null)
  const windows = useAvailability(order, date)
  const current = order.appointment?.window

  const submit = async () => {
    if (!selected) return
    setError(null)
    try { await rescheduleAsync({ order, window: selected }); onClose() } catch (e) { setError(describeError(e)) }
  }

  return (
    <Modal title="تعديل موعد المعاينة" onClose={onClose} busy={isRescheduling}>
      {current && <p className="acc-modal__text">الموعد الحالي: {formatLongDate(current.startAt)} · {formatTimeRange(current)}</p>}
      <label className="acc-label" htmlFor="acc-resched-date">اختر اليوم</label>
      <input id="acc-resched-date" type="date" className="acc-input" min={tomorrow} value={date} onChange={(e) => { setDate(e.target.value); setSelected(null) }} />

      <fieldset className="acc-windows" aria-busy={windows.isFetching}>
        <legend className="acc-label">المواعيد المتاحة</legend>
        {windows.isFetching && <p className="acc-modal__hint">جارٍ تحميل المواعيد...</p>}
        {windows.isError && <p className="acc-modal__error" role="alert">تعذّر تحميل المواعيد. حاول مرة أخرى.</p>}
        {!windows.isFetching && windows.data?.length === 0 && <p className="acc-modal__hint">لا توجد مواعيد متاحة في هذا اليوم. جرّب يوماً آخر.</p>}
        {!windows.isFetching && windows.data?.map((w) => (
          <label key={w.startAt} className={`acc-window${selected?.startAt === w.startAt ? ' is-selected' : ''}`}>
            <input type="radio" name="acc-window" checked={selected?.startAt === w.startAt} onChange={() => setSelected(w)} />
            <span>{formatTimeRange(w)}</span>
          </label>
        ))}
      </fieldset>
      <p className="acc-modal__hint">التوفر غير مضمون حتى يتم تأكيد الموعد.</p>

      {error && <p className="acc-modal__error" role="alert">{error}</p>}
      <div className="acc-modal__actions">
        <button type="button" className="acc-btn acc-btn--navy" onClick={submit} disabled={!selected || isRescheduling}>{isRescheduling ? 'جارٍ الإرسال...' : 'تأكيد الموعد الجديد'}</button>
        <button type="button" className="acc-btn acc-btn--outline" onClick={onClose} disabled={isRescheduling}>العودة</button>
      </div>
    </Modal>
  )
}
