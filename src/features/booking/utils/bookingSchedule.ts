import type { SlotDraft } from '../types/booking.types'
import type { Window } from '../api/booking.api.types'

export function getLocalDateValue(date = new Date()) {
  const y = date.getFullYear(); const m = String(date.getMonth() + 1).padStart(2, '0'); const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const EMPTY_SLOT: SlotDraft = { date: '', window: null }
export const isSlotEmpty = (slot: SlotDraft) => !slot.date && !slot.window
export const isSlotComplete = (slot: SlotDraft) => Boolean(slot.date && slot.window)

/** Slot errors: `required` demands a full slot; otherwise empty is fine but half-filled is not. */
export function getSlotError(slot: SlotDraft, label: string, required: boolean): string | null {
  if (isSlotEmpty(slot)) return required ? `حدد ${label}.` : null
  if (!isSlotComplete(slot)) return `أكمل التاريخ والوقت في ${label}.`
  if (slot.date < getLocalDateValue()) return `اختر تاريخًا اليوم أو بعده في ${label}.`
  return null
}

export function getReturnAfterDeliveryError(delivery: SlotDraft, ret: SlotDraft): string | null {
  if (!delivery.window || !ret.window) return null
  return Date.parse(ret.window.startAt) <= Date.parse(delivery.window.startAt) ? 'موعد الإرجاع يجب أن يكون بعد موعد الاستلام.' : null
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
export const toArabicDigits = (value: string | number) => String(value).replace(/\d/g, (d) => AR_DIGITS[Number(d)] ?? d)

function clock(hhmm: string) {
  const hour = Number(hhmm.slice(0, 2)); const min = hhmm.slice(3, 5)
  return `${toArabicDigits(hour % 12 === 0 ? 12 : hour % 12)}:${toArabicDigits(min)}`
}
/** "٩:٠٠ – ١١:٠٠ صباحًا" read straight from the ISO string, so it never shifts with the browser time zone. */
export function formatWindow(w: Window) {
  const start = w.startAt.slice(11, 16); const end = w.endAt.slice(11, 16)
  return `${clock(start)} – ${clock(end)} ${Number(start.slice(0, 2)) < 12 ? 'صباحًا' : 'مساءً'}`
}
export function formatDate(date: string) {
  if (!date) return ''
  return new Intl.DateTimeFormat('ar-SY-u-nu-arab', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${date}T12:00:00`))
}
export const formatSlot = (slot: SlotDraft) => (slot.window ? `${formatDate(slot.date)} · ${formatWindow(slot.window)}` : '')
export const formatMoney = (amount: string, currency = 'ل.س') => `${toArabicDigits(Number(amount).toLocaleString('en-US'))} ${currency}`

export function getScheduleValidationError(schedule: {
  deliveryDate: string; deliveryTime: string; returnDate: string; returnTime: string
}): string | null {
  if (!schedule.deliveryDate || !schedule.deliveryTime || !schedule.returnDate || !schedule.returnTime) return 'أكمل مواعيد التوصيل والاسترجاع.'
  if (`${schedule.returnDate}T${schedule.returnTime}` <= `${schedule.deliveryDate}T${schedule.deliveryTime}`) return 'موعد الاسترجاع يجب أن يكون بعد موعد التوصيل.'
  return null
}

export function formatScheduleDateTime(date: string, time: string) {
  if (!date || !time) return ''
  return new Intl.DateTimeFormat('ar-SY-u-nu-arab', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(`${date}T${time}`))
}
