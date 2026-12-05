import type { AddressDraft, BookingData, ServiceId, StepId } from '../types/booking.types'
import { getLocalDateValue, getReturnAfterDeliveryError, getSlotError } from '../utils/bookingSchedule'
import { validateAddressFormValues } from '../../addresses/utils/addressForm'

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
  const errors = validateAddressFormValues({
    label: a.label,
    addressLine: a.addressLine,
    building: a.building,
    floorNo: a.floor,
    elevatorType: a.elevatorType,
    propertyType: a.propertyType,
    accessNotes: a.accessNotes,
    location: a.location,
    areaId: a.location?.areaId ?? '',
    governorateId: a.location?.governorateId ?? null,
  }).map((message) => `${message} (${label})`)
  if (a.location?.isCovered === false) errors.push(`العنوان (${label}) خارج نطاق التغطية الحالي.`)
  return errors
}

const quantity: StepDef = {
  id: 'quantity', title: 'كم صندوق تحتاج؟', subtitle: 'أدخل العدد مباشرة، أو دع الحاسبة تساعدك في تقدير احتياجك.',
  validate: (d) => (Number.isInteger(d.boxCount) && d.boxCount > 0 ? [] : ['أدخل عدد الصناديق (رقم صحيح أكبر من صفر).']),
}
const boxAddresses: StepDef = {
  id: 'addresses', title: 'أين نوصّل الصناديق ونسترجعها؟', subtitle: 'اختر عنواناً محفوظاً أو أضف عنواناً جديداً مع تفاصيل المبنى والوصول.',
  validate: (d) => [...addressErrors(d.boxAddresses.delivery, 'عنوان استلام الصناديق'), ...addressErrors(d.boxAddresses.return, 'عنوان إرجاع الصناديق')],
}
const boxSchedule: StepDef = {
  id: 'schedule', title: 'اختر المواعيد المناسبة',
  validate: (d) => compact([getSlotError(d.boxSchedule.delivery, 'موعد الاستلام', true), getSlotError(d.boxSchedule.return, 'موعد الإرجاع', true), getReturnAfterDeliveryError(d.boxSchedule.delivery, d.boxSchedule.return)]),
}
const boxMovingSchedule: StepDef = {
  id: 'schedule', title: 'اختر مواعيد الصناديق والنقل',
  validate: (d) => {
    const delivery = d.boxSchedule.delivery.window
    const moving = d.moveSlot.window
    const boxReturn = d.boxSchedule.return.window
    return compact([
      getSlotError(d.boxSchedule.delivery, 'موعد توصيل الصناديق', true),
      getSlotError(d.moveSlot, 'موعد النقل', true),
      getSlotError(d.boxSchedule.return, 'موعد إرجاع الصناديق', true),
      getReturnAfterDeliveryError(d.boxSchedule.delivery, d.boxSchedule.return),
      delivery && moving && Date.parse(moving.startAt) < Date.parse(delivery.endAt) ? 'يجب أن يكون موعد النقل بعد توصيل الصناديق.' : null,
      moving && boxReturn && Date.parse(boxReturn.startAt) < Date.parse(moving.endAt) ? 'يجب أن يكون إرجاع الصناديق بعد موعد النقل.' : null,
    ])
  },
}
const packing: StepDef = {
  id: 'packing', title: 'من يتولى تعبئة الصناديق؟',
  subtitle: 'اختر التعبئة الذاتية أو أضف خدمة التعبئة من فريقنا.',
  validate: (d) => d.packingMode ? [] : ['اختر طريقة تعبئة الصناديق.'],
}
const storage = (subtitle: string): StepDef => ({
  id: 'storage', title: 'تحتاج تخزينًا مؤقتًا؟', subtitle,
  validate: (d) => {
    if (d.storage.requested === null) return ['اختر إن كنت تحتاج تخزينًا مؤقتًا.']
    if (d.storage.requested && (!d.storage.startDate || !d.storage.endDate)) return ['حدد تاريخ بداية التخزين وتاريخ انتهائه.']
    if (d.storage.requested && d.storage.startDate < getLocalDateValue()) return ['اختر تاريخ بداية تخزين اليوم أو بعده.']
    if (d.storage.requested && d.storage.endDate <= d.storage.startDate) return ['يجب أن يكون تاريخ انتهاء التخزين بعد تاريخ بدايته.']
    return []
  },
  continueLabel: (d) => (d.storage.requested ? 'اطلب عرضًا مبدئيًا للتخزين' : 'متابعة'),
})
const route = (withMoveSlot: boolean, id: StepId = 'route'): StepDef => ({
  id, title: withMoveSlot ? 'حدد عنوان الانطلاق والوجهة' : 'عنوان الانطلاق والوجهة', subtitle: 'اختر عنواناً محفوظاً أو أضف عنواناً جديداً مع تفاصيل المبنى والوصول.',
  validate: (d) => [...addressErrors(d.route.origin, 'عنوان الانطلاق'), ...addressErrors(d.route.destination, 'عنوان الوجهة'), ...(withMoveSlot ? compact([getSlotError(d.moveSlot, 'موعد النقل', true)]) : [])],
})
const furnitureRoute: StepDef = {
  id: 'route', title: 'حدد عنوان الانطلاق والوجهة', subtitle: 'اختر عنواناً محفوظاً أو أضف عنواناً جديداً مع تفاصيل المبنى والوصول.',
  validate: (d) => [
    ...addressErrors(d.route.origin, 'عنوان الانطلاق'),
    ...addressErrors(d.route.destination, 'عنوان الوجهة'),
    ...compact([getSlotError(d.moveSlot, 'موعد النقل', true)]),
  ],
}
const review: StepDef = { id: 'review', title: 'مراجعة الطلب', subtitle: 'راجع التفاصيل، ثم أكّد الطلب ليظهر السعر.', validate: () => [], noContinue: true }

const sizeMode: StepDef = {
  id: 'sizeMode', title: 'هل تعرف حجم النقلة؟',
  validate: (d) => {
    if (d.sizeMode === null) return ['اختر إن كنت تعرف حجم النقلة أو تحتاج موظفًا لتقديره.']
    return []
  },
}
const pkg: StepDef = { id: 'package', title: 'اختر الباقة', validate: (d) => (d.selectedPackage ? [] : ['اختر باقة للمتابعة.']), noContinue: true }
const property: StepDef = {
  id: 'property', title: 'تفاصيل عقارك الفعلية',
  validate: (d) => compact([
    !(Number.isInteger(d.property.roomsCount) && d.property.roomsCount > 0) ? 'أدخل عدد الغرف.' : null,
  ]),
}
/** Order of reveal per service. Each step appears only after the previous one is confirmed and valid. */
export const FLOWS: Record<ServiceId, StepDef[]> = {
  boxes: [quantity, boxAddresses, boxSchedule, storage('نحفظ صناديقك في مساحة آمنة حتى يصبح مكانك الجديد جاهزًا.'), review],
  'boxes-move': [quantity, packing, route(false), boxMovingSchedule, storage('نحفظ صناديقك وأغراضك في مساحة آمنة حتى يصبح مكانك الجديد جاهزًا.'), review],
  furniture: [sizeMode, furnitureRoute, storage('نحفظ أثاثك في مساحة آمنة حتى يحين موعد الوصول إلى مكانك الجديد.'), review],
  full: [pkg, property, route(false), boxMovingSchedule, storage('نحفظ أثاثك في مساحة آمنة حتى يصبح مكانك الجديد جاهزًا.'), review],
}

export const stepKey = (service: ServiceId, id: StepId) => `${service}:${id}`
