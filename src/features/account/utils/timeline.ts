import type { AppointmentView, MilestoneCode, OrderMilestone } from '../types/account.types'
import { formatDayMonth } from './format'

export const MILESTONE_LABELS: Record<MilestoneCode, string> = {
  RECEIVED: 'استلام الطلب',
  INSPECTION: 'المعاينة',
  APPROVAL: 'اعتماد العرض',
  DELIVERY: 'توصيل الصناديق',
  TRANSPORT_DAY: 'يوم النقل',
  RETURN_INSPECTION: 'استرجاع الصناديق وفحصها',
  COMPLETED: 'اكتمال الطلب',
}

/** Short caption under each stage; the wording depends only on the stage code and its state. */
export function milestoneCaption(m: OrderMilestone, appointment?: AppointmentView | null): string {
  switch (m.code) {
    case 'RECEIVED': return m.state === 'DONE' ? 'تم تسجيل التفاصيل' : 'قيد المراجعة'
    case 'INSPECTION':
      if (m.state === 'DONE') return 'تمت المعاينة'
      if (appointment?.kind === 'ASSESSMENT') return appointment.status === 'CONFIRMED' ? 'الموعد مؤكد' : 'بانتظار تأكيد الموعد'
      return 'بانتظار تحديد الموعد'
    case 'APPROVAL': return m.state === 'DONE' ? 'تم اعتماد العرض' : 'بانتظار موافقتك'
    case 'DELIVERY':
    case 'TRANSPORT_DAY': return m.at ? formatDayMonth(m.at) : 'يُحدد الموعد لاحقاً'
    case 'RETURN_INSPECTION': return m.state === 'DONE' ? 'تم الاسترجاع والفحص' : 'بعد انتهاء الخدمة'
    case 'COMPLETED': return m.state === 'DONE' ? 'تم إنجاز الطلب' : 'بعد التنفيذ'
  }
}
