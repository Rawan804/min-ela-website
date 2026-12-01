import type { BookingData, ServiceId } from '../types/booking.types'
import { formatDate, formatSlot, toArabicDigits } from './bookingSchedule'
import { getLocationLabel } from './locationLabel'

export interface SummaryRow { label: string; value: string }

const place = (a: BookingData['route']['origin']) =>
  `${getLocationLabel(a.location, '—')} · الطابق ${toArabicDigits(a.floor || '—')} · ${a.hasElevator ? 'يوجد مصعد' : 'لا يوجد مصعد'}`

/** Summary rows shown in the review step. Only shows what the chosen flow actually collected. */
export function buildSummary(service: ServiceId, d: BookingData): SummaryRow[] {
  const rows: SummaryRow[] = []
  const hasBoxes = service === 'boxes' || service === 'boxes-move'
  if (hasBoxes) {
    rows.push({ label: 'عدد الصناديق', value: toArabicDigits(d.boxCount) })
    rows.push({ label: 'عنوان استلام الصناديق', value: place(d.boxAddresses.delivery) })
    rows.push({ label: 'عنوان إرجاع الصناديق', value: place(d.boxAddresses.return) })
    rows.push({ label: 'موعد الاستلام', value: formatSlot(d.boxSchedule.delivery) })
    rows.push({ label: 'موعد الإرجاع', value: formatSlot(d.boxSchedule.return) })
  }
  if (service === 'full' && d.selectedPackage) {
    rows.push({ label: 'الباقة المختارة', value: d.selectedPackage.name })
    rows.push({ label: 'عدد الغرف', value: toArabicDigits(d.property.roomsCount) })
    rows.push({ label: 'المساحة التقريبية', value: `${toArabicDigits(d.property.areaM2)} م²` })
    if (d.property.notes.trim()) rows.push({ label: 'ملاحظات', value: d.property.notes.trim() })
  }
  if (service === 'furniture') {
    rows.push({ label: 'حجم النقلة', value: d.sizeMode === 'known' ? `${toArabicDigits(d.tripCount)} نقلة بالشاحنة` : 'معاينة مجانية لتقدير الحجم' })
    if (d.sizeMode === 'expert') rows.push({ label: 'موعد زيارة المندوب', value: formatSlot(d.expertSlot) || 'يُحدد لاحقًا' })
  }
  if (service !== 'boxes') {
    rows.push({ label: service === 'boxes-move' ? 'عنوان الانطلاق' : 'عنوان استلام الأثاث', value: place(d.route.origin) })
    rows.push({ label: 'عنوان الوجهة', value: place(d.route.destination) })
    if (d.moveSlot.window && service !== 'furniture') rows.push({ label: 'موعد النقل', value: formatSlot(d.moveSlot) })
    if (service === 'furniture' && d.sizeMode === 'known') rows.push({ label: 'موعد النقل المفضل', value: formatSlot(d.moveSlot) })
  }
  if (service === 'full') {
    const inspect = d.selectedPackage?.inspectionRequired || d.inspection.requested
    rows.push({ label: 'المعاينة قبل النقل', value: inspect ? (formatSlot(d.inspection.slot) || 'مطلوبة — الموعد يُحدد لاحقًا') : 'غير مطلوبة' })
  }
  rows.push({ label: 'التخزين المؤقت', value: d.storage.requested ? `${toArabicDigits(d.storage.days)} أيام (يُسعَّر منفصلًا)` : 'غير مضاف' })
  return rows.filter((r) => r.value !== formatDate(''))
}
