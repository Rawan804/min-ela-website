import { toArabicDigits } from '../../booking/utils/bookingSchedule'
import type { PricingUnit, QuoteLineType, QuoteStatus } from '../types/quote.types'

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  ACTIVE: 'فعّال',
  ACCEPTED: 'مقبول',
  REJECTED: 'مرفوض',
  EXPIRED: 'منتهي الصلاحية',
  SUPERSEDED: 'حلّ محله عرض أحدث',
}
export const quoteStatusLabel = (status: string): string => QUOTE_STATUS_LABELS[status as QuoteStatus] ?? status

export const QUOTE_LINE_TYPE_LABELS: Record<QuoteLineType, string> = {
  BASE: 'أساسي',
  SURCHARGE: 'رسوم إضافية',
  DISCOUNT: 'خصم',
  TAX: 'ضريبة',
  DEPOSIT: 'ضمان',
}

export const PRICING_UNIT_LABELS: Record<PricingUnit, string> = {
  FIXED: 'مبلغ ثابت',
  PER_UNIT: 'للوحدة',
  PER_DAY: 'لكل يوم',
  PER_PERIOD: 'لكل فترة',
  PER_UNIT_DAY: 'للوحدة في اليوم',
  PER_KM: 'للكيلومتر',
  PER_TRIP: 'للرحلة',
  PER_HOUR: 'للساعة',
  PER_SQUARE_METER: 'للمتر المربع',
}

const CURRENCY_LABELS: Record<string, string> = { SYP: 'ل.س' }

/**
 * المبالغ تصل Strings من الباك ولا تُحسب في الواجهة: نجمّع خانات الآلاف على النص نفسه
 * (دون تحويله إلى Number حتى لا نخسر دقة) ونحذف أصفار الكسر الزائدة فقط.
 */
export function formatDecimal(value: string): string {
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(value.trim())
  if (!match) return toArabicDigits(value)
  const [, sign, integer, fraction] = match
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const trimmed = fraction?.replace(/0+$/, '')
  return toArabicDigits(`${sign}${grouped}${trimmed ? `.${trimmed}` : ''}`)
}

/** المبلغ كما جاء من الباك مع العملة القادمة منه (`currencyCode`). */
export const formatQuoteMoney = (amount: string, currencyCode: string): string =>
  `${formatDecimal(amount)} ${CURRENCY_LABELS[currencyCode] ?? currencyCode}`

/** هل النص يمثل صفراً؟ للعرض فقط (إخفاء بنود فارغة)، وليس لحساب أي قيمة. */
export const isZeroAmount = (value: string): boolean => /^-?0*(\.0*)?$/.test(value.trim())

export const isQuoteExpired = (expiresAt: string, now = Date.now()): boolean => {
  const time = new Date(expiresAt).getTime()
  return Number.isFinite(time) && time <= now
}
