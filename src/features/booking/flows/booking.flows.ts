import type { AddressDraft, BookingData, ServiceId, StepId } from '../types/booking.types'
import { getReturnAfterDeliveryError, getSlotError } from '../utils/bookingSchedule'

export interface StepDef {
  id: StepId
  title: string
  subtitle?: string
  /** Empty array = valid. Messages are shown only after the user presses continue. */
  validate: (data: BookingData) => string[]
  continueLabel?: (data: BookingData) => string
  /** The step advances itself (package cards) or is the final review. */
  noContinue?: boolean
}

const compact = (items: Array<string | null>) => items.filter((m): m is string => Boolean(m))

function addressErrors(a: AddressDraft, label: string): string[] {
  const out: string[] = []
  if (a.location?.latitude === undefined || a.location.longitude === undefined) out.push(`حدد ${label} على الخريطة.`)
  else if (!a.location.areaId) out.push(`تعذر مطابقة ${label} بمنطقة معروفة.`)
  else if (a.location.isCovered === false) out.push(`${label} خارج نطاق التغطية الحالي.`)
  const floor = Number(a.floor)
  if (a.floor.trim() === '' || !Number.isInteger(floor) || floor < -10 || floor > 200) out.push(`أدخل رقم طابق صحيح بين -١٠ و٢٠٠ في ${label}.`)
  if (a.hasElevator === null) out.push(`حدد هل يوجد مصعد في ${label}.`)
  if (!a.propertyType) out.push(`حدد نوع العقار في ${label}.`)
  return out
}

const quantity: StepDef = {
  id: 'quantity', title: 'كم صندوق تحتاج؟', subtitle: 'أدخل العدد مباشرة، أو دع الحاسبة تساعدك في تقدير احتياجك.',
  validate: (d) => (Number.isInteger(d.boxCount) && d.boxCount > 0 ? [] : ['أدخل عدد الصناديق (رقم صحيح أكبر من صفر).']),
}
const boxAddresses: StepDef = {
  id: 'addresses', title: 'أين نوصّل الصناديق ونسترجعها؟', subtitle: 'ابحث عن العنوان أو حدده على الخريطة، ثم أضف تفاصيل الوصول.',
  validate: (d) => [...addressErrors(d.boxAddresses.delivery, 'عنوان استلام الصناديق'), ...addressErrors(d.boxAddresses.return, 'عنوان إرجاع الصناديق')],
}
const boxSchedule: StepDef = {
  id: 'schedule', title: 'اختر المواعيد المناسبة',
  validate: (d) => compact([getSlotError(d.boxSchedule.delivery, 'موعد الاستلام', true), getSlotError(d.boxSchedule.return, 'موعد الإرجاع', true), getReturnAfterDeliveryError(d.boxSchedule.delivery, d.boxSchedule.return)]),
}
const storage = (subtitle: string): StepDef => ({
  id: 'storage', title: 'تحتاج تخزينًا مؤقتًا؟', subtitle,
  validate: (d) => {
    if (d.storage.requested === null) return ['اختر إن كنت تحتاج تخزينًا مؤقتًا.']
    if (d.storage.requested && !(Number.isInteger(d.storage.days) && d.storage.days > 0)) return ['أدخل مدة التخزين بالأيام.']
    return []
  },
  continueLabel: (d) => (d.storage.requested ? 'اطلب عرضًا مبدئيًا للتخزين' : 'متابعة'),
})
const route = (withMoveSlot: boolean, id: StepId = 'route'): StepDef => ({
  id, title: withMoveSlot ? 'حدد عنوان الانطلاق والوجهة' : 'عنوان الانطلاق والوجهة', subtitle: 'ابحث عن العنوان أو حدده على الخريطة، ثم أضف تفاصيل الوصول.',
  validate: (d) => [...addressErrors(d.route.origin, 'عنوان الانطلاق'), ...addressErrors(d.route.destination, 'عنوان الوجهة'), ...(withMoveSlot ? compact([getSlotError(d.moveSlot, 'موعد النقل', true)]) : [])],
})
const review: StepDef = { id: 'review', title: 'مراجعة الطلب', subtitle: 'راجع التفاصيل، ثم أكّد الطلب ليظهر السعر.', validate: () => [], noContinue: true }

const sizeMode: StepDef = {
  id: 'sizeMode', title: 'هل تعرف حجم النقلة؟',
  validate: (d) => {
    if (d.sizeMode === null) return ['اختر إن كنت تعرف حجم النقلة أو تحتاج خبيرًا.']
    if (d.sizeMode === 'known') return compact([!(Number.isInteger(d.tripCount) && d.tripCount > 0) ? 'أدخل عدد نقلات الشاحنة.' : null, getSlotError(d.moveSlot, 'موعد النقل المفضل', true)])
    return compact([getSlotError(d.expertSlot, 'موعد زيارة المندوب', false)])
  },
}
const pkg: StepDef = { id: 'package', title: 'اختر الباقة', validate: (d) => (d.selectedPackage ? [] : ['اختر باقة للمتابعة.']), noContinue: true }
const property: StepDef = {
  id: 'property', title: 'تفاصيل عقارك الفعلية',
  validate: (d) => compact([
    !(Number.isInteger(d.property.roomsCount) && d.property.roomsCount > 0) ? 'أدخل عدد الغرف.' : null,
    !(d.property.areaM2 > 0) ? 'أدخل المساحة التقريبية.' : null,
    getSlotError(d.moveSlot, 'موعد النقل المفضل', true),
  ]),
}
const inspection: StepDef = {
  id: 'inspection', title: 'هل ترغب بمعاينة قبل النقل؟',
  validate: (d) => {
    const required = d.selectedPackage?.inspectionRequired ?? false
    if (!required && d.inspection.requested === null) return ['اختر إن كنت ترغب بمعاينة قبل النقل.']
    return d.inspection.requested || required ? compact([getSlotError(d.inspection.slot, 'موعد المعاينة', false)]) : []
  },
}

/** Order of reveal per service. Each step appears only after the previous one is confirmed and valid. */
export const FLOWS: Record<ServiceId, StepDef[]> = {
  boxes: [quantity, boxAddresses, boxSchedule, storage('نحفظ صناديقك في مساحة آمنة حتى يصبح مكانك الجديد جاهزًا.'), review],
  'boxes-move': [quantity, boxAddresses, boxSchedule, route(true), storage('نحفظ صناديقك وأغراضك في مساحة آمنة حتى يصبح مكانك الجديد جاهزًا.'), review],
  furniture: [sizeMode, route(false), storage('نحفظ أثاثك في مساحة آمنة حتى يحين موعد الوصول إلى مكانك الجديد.'), review],
  full: [pkg, property, route(false), inspection, review],
}

export const stepKey = (service: ServiceId, id: StepId) => `${service}:${id}`
