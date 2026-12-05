import type { CustomerTimelineEvent, OrderStatus } from '../types/order.types'

/** تسميات حالة الطلب للعميل (كانت داخل OrderCard، نُقلت هنا لإعادة استخدامها دون تكرار). */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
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

/** حالة قادمة من الباك قد لا نعرفها بعد (توسّع مستقبلي): نعرضها كما هي بدل أن نكسر الصفحة. */
export const orderStatusLabel = (status: string): string => ORDER_STATUS_LABELS[status as OrderStatus] ?? status

export function formatDateTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('ar-SY-u-nu-arab', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export interface TimelineEntry { key: string; title: string; detail?: string; occurredAt: string }

function chronologicalEvents(events: CustomerTimelineEvent[]) {
  return events
    .map((event, index) => ({ event, index }))
    .sort((a, b) => {
      const aTime = Date.parse(a.event.occurredAt)
      const bTime = Date.parse(b.event.occurredAt)
      if (!Number.isFinite(aTime)) return Number.isFinite(bTime) ? 1 : a.index - b.index
      if (!Number.isFinite(bTime)) return -1
      return aTime - bTime || a.index - b.index
    })
}

/** Latest status transition returned by the backend, independent of response array order. */
export function latestTimelineStatusEvent(events: CustomerTimelineEvent[]): CustomerTimelineEvent | undefined {
  const ordered = chronologicalEvents(events)
  for (let index = ordered.length - 1; index >= 0; index -= 1) {
    if (ordered[index].event.status) return ordered[index].event
  }
  return undefined
}

/**
 * يحوّل حدث الباك إلى نص للعرض.
 * `status` و`fromStatus` اختياريان حسب نوع الحدث، فلا نفترض وجودهما.
 */
export function describeTimelineEvent(event: CustomerTimelineEvent): { title: string; detail?: string } {
  switch (event.eventType) {
    case 'ORDER_CREATED':
      return { title: 'تم إنشاء الطلب', detail: event.status ? `الحالة: ${orderStatusLabel(event.status)}` : undefined }
    case 'STATUS_CHANGED': {
      if (event.fromStatus && event.status) return { title: 'تغيّرت حالة الطلب', detail: `من «${orderStatusLabel(event.fromStatus)}» إلى «${orderStatusLabel(event.status)}»` }
      if (event.status) return { title: 'تغيّرت حالة الطلب', detail: `الحالة الآن: ${orderStatusLabel(event.status)}` }
      return { title: 'تغيّرت حالة الطلب' }
    }
    case 'STORAGE_COMPLETED':
      return { title: 'اكتمل التخزين المؤقت' }
    default:
      return { title: 'تحديث على الطلب' }
  }
}

/** ترتيب زمني تصاعدي (الأقدم أولاً). الباك يرسلها مرتبة، لكننا لا نعتمد على ذلك ونحافظ على ترتيب الوصول عند التساوي. */
export function timelineEntries(events: CustomerTimelineEvent[]): TimelineEntry[] {
  return chronologicalEvents(events)
    .map(({ event, index }) => ({ key: `${event.eventType}-${event.occurredAt}-${index}`, occurredAt: event.occurredAt, ...describeTimelineEvent(event) }))
}
