import type { Decimal, Window } from '../types/account.types'

const TZ = 'Asia/Damascus'
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'

export const toArabicDigits = (value: string | number) => String(value).replace(/\d/g, (d) => AR_DIGITS[Number(d)])

const CURRENCY_LABEL: Record<string, string> = { SYP: 'ل.س' }

/** "1200000" → "١,٢٠٠,٠٠٠ ل.س" (Arabic-Indic digits with Latin commas, as in the design). */
export function formatMoney(amount: Decimal | number, currencyCode = 'SYP'): string {
  const n = Number(amount)
  const grouped = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0)
  return `${toArabicDigits(grouped)} ${CURRENCY_LABEL[currencyCode] ?? currencyCode}`
}

const parts = (iso: string, options: Intl.DateTimeFormatOptions) => {
  const out: Record<string, string> = {}
  new Intl.DateTimeFormat('ar-SY-u-nu-arab', { timeZone: TZ, ...options }).formatToParts(new Date(iso)).forEach((p) => { out[p.type] = p.value })
  return out
}

/** "١٤ كانون الأول" */
export const formatDayMonth = (iso: string) => { const p = parts(iso, { day: 'numeric', month: 'long' }); return `${p.day} ${p.month}` }
/** "١٤ كانون الأول ٢٠٢٦" */
export const formatDate = (iso: string) => { const p = parts(iso, { day: 'numeric', month: 'long', year: 'numeric' }); return `${p.day} ${p.month} ${p.year}` }
/** "الثلاثاء ٨ كانون الأول ٢٠٢٦" */
export const formatLongDate = (iso: string) => { const p = parts(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); return `${p.weekday} ${p.day} ${p.month} ${p.year}` }

const clock = (iso: string) => {
  const p = parts(iso, { hour: 'numeric', minute: '2-digit', hour12: false })
  const h24 = Number(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', hour12: false }).format(new Date(iso))) % 24
  const h12 = h24 % 12 || 12
  return { text: `${toArabicDigits(h12)}:${p.minute}`, period: h24 < 12 ? 'صباحًا' : 'مساءً' }
}
/** "١٠:٠٠ صباحًا" */
export const formatTime = (iso: string) => { const c = clock(iso); return `${c.text} ${c.period}` }
/** "١٠:٠٠ – ١٢:٠٠ صباحًا" (period of the start time, as in the design) */
export const formatTimeRange = (w: Window) => `${clock(w.startAt).text} – ${clock(w.endAt).text} ${clock(w.startAt).period}`

/** "1042" → "#١٠٤٢" ; "ف-1018" → "#ف-١٠١٨" */
export const formatNumber = (value: string) => `#${toArabicDigits(value)}`

/** Calendar day (YYYY-MM-DD) of an ISO timestamp in the business time zone. */
export const dayKey = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(iso))
