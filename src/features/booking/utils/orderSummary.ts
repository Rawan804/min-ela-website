import type { BookingData, ServiceId } from '../types/booking.types'
import { formatDate, formatSlot, toArabicDigits } from './bookingSchedule'

export interface SummaryRow { label: string; value: string }

const propertyTypeLabel = (propertyType: BookingData['route']['origin']['propertyType']) => ({
  APARTMENT: 'شقة',
  HOUSE: 'منزل',
  VILLA: 'فيلا',
  OFFICE: 'مكتب',
  WAREHOUSE: 'مستودع',
  SHOP: 'متجر',
  OTHER: 'أخرى',
}[propertyType ?? 'OTHER'])

const place = (a: BookingData['route']['origin']) => {
  const elevator = a.elevatorType === 'FREIGHT' ? 'مصعد بضائع' : a.elevatorType === 'PASSENGER' ? 'مصعد ركاب' : 'لا يوجد مصعد'
  const lines = [a.addressLine, a.building].filter(Boolean).join('، ')
  const details = [
    a.label,
    lines,
    `الطابق ${toArabicDigits(a.floor || '—')}`,
    elevator,
    propertyTypeLabel(a.propertyType),
    a.accessNotes.trim() ? `ملاحظات الوصول: ${a.accessNotes.trim()}` : null,
  ].filter(Boolean)
  return details.join(' · ')
}

/** Summary rows shown in the review step. Only shows what the chosen flow actually collected. */
export function buildSummary(service: ServiceId, d: BookingData): SummaryRow[] {
  const rows: SummaryRow[] = []
  const hasBoxes = service === 'boxes' || service === 'boxes-move'
  if (hasBoxes) {
    rows.push({ label: 'عدد الصناديق', value: toArabicDigits(d.boxCount) })
    if (service === 'boxes') {
      rows.push({ label: 'عنوان استلام الصناديق', value: place(d.boxAddresses.delivery) })
      rows.push({ label: 'عنوان إرجاع الصناديق', value: place(d.boxAddresses.return) })
      rows.push({ label: 'موعد الاستلام', value: formatSlot(d.boxSchedule.delivery) })
      rows.push({ label: 'موعد الإرجاع', value: formatSlot(d.boxSchedule.return) })
    }
  }
  if (service === 'full' && d.selectedPackage) {
    rows.push({ label: 'الباقة المختارة', value: d.selectedPackage.name })
    rows.push({ label: 'عدد الغرف', value: toArabicDigits(d.property.roomsCount) })
    rows.push({ label: 'المساحة التقريبية', value: `${toArabicDigits(d.property.areaM2)} م²` })
    if (d.property.notes.trim()) rows.push({ label: 'ملاحظات', value: d.property.notes.trim() })
  }
  if (service === 'furniture') {
    rows.push({ label: 'تقدير حجم النقلة', value: d.sizeMode === 'known' ? 'أعرف حجم نقلتي' : 'طلب موظف لتقدير الحجم' })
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
