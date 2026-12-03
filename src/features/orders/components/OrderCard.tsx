import { motion } from 'framer-motion'
import { ArrowLeft, RotateCcw, Trash2 } from 'lucide-react'
import type { OrderStatus, OrderSummary } from '../types/order.types'
import { toArabicDigits } from '../../booking/utils/bookingSchedule'

const STATUS_LABELS: Record<OrderStatus, string> = {
  DRAFT: 'مسودة',
  AWAITING_INSPECTION: 'بانتظار المعاينة',
  AWAITING_APPROVAL: 'بانتظار موافقتك',
  CONFIRMED: 'مؤكد',
  SCHEDULED: 'مجدول',
  IN_PROGRESS: 'قيد التنفيذ',
  RETURN_INSPECTION: 'فحص الصناديق',
  COMPLETED: 'مكتمل',
  CLOSED: 'مغلق',
  CANCELLED: 'ملغى',
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('ar-SY-u-nu-arab', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

interface Props {
  order: OrderSummary
  serviceName: string
  onResume?: () => void
  onDelete?: () => void
  onRestart?: () => void
  busy?: boolean
}

export default function OrderCard({ order, serviceName, onResume, onDelete, onRestart, busy = false }: Props) {
  const isDraft = order.status === 'DRAFT'
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="card mt-4 border border-navy/5 shadow-sm"
      dir="rtl"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-navy/55">رقم الطلب</p>
          <h2 className="mt-1 text-xl font-extrabold">{order.orderNumber}</h2>
          <p className="mt-2 text-base font-bold text-coral">{serviceName}</p>
        </div>
        <span className={`rounded-full px-4 py-1.5 text-sm font-bold ${isDraft ? 'bg-sand text-navy' : 'bg-teal/25 text-navy'}`}>
          {STATUS_LABELS[order.status]}
        </span>
      </div>
      <dl className="mt-4 grid gap-3 rounded-2xl bg-cream/70 p-4 text-sm sm:grid-cols-3">
        <div><dt className="text-navy/55">أُنشئ في</dt><dd className="mt-1 font-bold">{formatDate(order.createdAt)}</dd></div>
        <div><dt className="text-navy/55">آخر تحديث</dt><dd className="mt-1 font-bold">{formatDate(order.updatedAt)}</dd></div>
        <div><dt className="text-navy/55">رقم النسخة</dt><dd className="mt-1 font-bold">{toArabicDigits(order.version)}</dd></div>
      </dl>
      {isDraft ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn-coral gap-2" onClick={onResume} disabled={busy}>
            متابعة المسودة <ArrowLeft size={16} aria-hidden="true" />
          </button>
          <button type="button" className="btn-light gap-2" onClick={onRestart} disabled={busy}>
            إعادة البدء <RotateCcw size={16} aria-hidden="true" />
          </button>
          <button type="button" className="btn-light gap-2 text-coral" onClick={onDelete} disabled={busy}>
            حذف المسودة <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <p className="mt-4 text-sm text-navy/60">تعرض واجهات Orders الحالية المسودات القابلة للاستكمال؛ تفاصيل دورة الطلب غير متاحة ضمن هذه المواصفة.</p>
      )}
    </motion.article>
  )
}
