import type { OrderDetail } from '../types/account.types'
import { formatLongDate, formatTimeRange } from '../utils/format'
import { APPOINTMENT_LABELS } from '../utils/orders'

export default function AppointmentCard({ order, onReschedule }: { order: OrderDetail; onReschedule: () => void }) {
  const a = order.appointment
  if (!a) return null // no upcoming appointment: never show a placeholder
  const canEdit = a.kind === 'ASSESSMENT' && order.allowedActions.includes('RESCHEDULE_APPOINTMENT')
  return (
    <div className="acc-appointment">
      <div className="acc-appointment__info">
        <h3 className="acc-appointment__title">{APPOINTMENT_LABELS[a.kind]} · {a.status === 'CONFIRMED' ? 'مؤكدة' : 'قيد التأكيد'}</h3>
        <p className="acc-appointment__when">{formatLongDate(a.window.startAt)} · {formatTimeRange(a.window)} · {a.areaName}</p>
      </div>
      {a.kind === 'ASSESSMENT' && (
        <button type="button" className="acc-btn acc-btn--outline" onClick={onReschedule} disabled={!canEdit}
          title={canEdit ? undefined : 'لا يمكن تعديل الموعد في الحالة الحالية'}>
          تعديل موعد المعاينة
        </button>
      )}
    </div>
  )
}
