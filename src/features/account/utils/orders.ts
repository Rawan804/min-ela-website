import type {
  AccountQuote, AppointmentKind, Decimal, DepositPublicView, InvoicePublic, OrderBundle, OrderDetail, OrderStatus, ReceiptPublic,
} from '../types/account.types'
import { formatDate, formatDayMonth, formatMoney, formatNumber, formatTime, toArabicDigits } from './format'

export const TERMINAL_STATUSES: OrderStatus[] = ['COMPLETED', 'CLOSED', 'CANCELLED']
export const isTerminal = (status: OrderStatus) => TERMINAL_STATUSES.includes(status)
export const isActive = (status: OrderStatus) => !isTerminal(status) && status !== 'DRAFT'

export const APPOINTMENT_LABELS: Record<AppointmentKind, string> = {
  ASSESSMENT: 'زيارة المندوب', DELIVERY: 'توصيل الصناديق', MOVE: 'يوم النقل', RETURN: 'استرجاع الصناديق',
}

/** "الباقة العائلية · من المزة إلى كفرسوسة · ١٤ كانون الأول ٢٠٢٦" */
export function orderSubtitle(order: OrderDetail): string {
  const from = order.stops.find((s) => s.stopType === 'PICKUP' || s.stopType === 'BOX_DELIVERY')
  const to = order.stops.find((s) => s.stopType === 'DROPOFF' || s.stopType === 'BOX_RETURN_PICKUP')
  const route = from && to && from.areaName !== to.areaName ? `من ${from.areaName} إلى ${to.areaName}` : from?.areaName
  const date = from?.window?.startAt
  return [order.package?.nameAr, route, date ? formatDate(date) : undefined].filter(Boolean).join(' · ')
}

/* ---------- quotes: one place decides what is "primary" and what is "alternative" ---------- */
export interface QuoteGroups {
  primary: AccountQuote | null      // the offer the customer is asked to decide on (or the one already decided)
  alternatives: AccountQuote[]      // other ACTIVE offers
  rejectedPrimary: boolean
}
export function groupQuotes(quotes: AccountQuote[]): QuoteGroups {
  const finals = quotes.filter((q) => q.quoteType === 'FINAL')
  const isAlt = (q: AccountQuote, first: AccountQuote | undefined) => (q.relation ? q.relation === 'ALTERNATIVE' : q !== first)
  const first = [...finals].sort((a, b) => a.quoteNo.localeCompare(b.quoteNo))[0]
  const primaries = finals.filter((q) => !isAlt(q, first))
  const accepted = finals.find((q) => q.status === 'ACCEPTED')
  const primary = accepted ?? primaries.find((q) => q.status === 'ACTIVE') ?? primaries[primaries.length - 1] ?? null
  const alternatives = accepted ? [] : finals.filter((q) => isAlt(q, first) && q.status === 'ACTIVE')
  return { primary, alternatives, rejectedPrimary: primary?.status === 'REJECTED' }
}
export const canDecide = (quote: AccountQuote, order: OrderDetail, action: 'ACCEPT' | 'REJECT') =>
  quote.status === 'ACTIVE' && order.allowedActions.includes(action === 'ACCEPT' ? 'ACCEPT_QUOTE' : 'REJECT_QUOTE') &&
  (quote.allowedActions ? quote.allowedActions.includes(action) : true)

/* ---------- invoices / receipts ---------- */
export type InvoicePaymentState = 'PAID' | 'AWAITING_PAYMENT' | 'VOID' | 'REFUNDED'
export const INVOICE_STATE_LABELS: Record<InvoicePaymentState, string> = {
  PAID: 'مدفوعة نقدًا', AWAITING_PAYMENT: 'بانتظار الدفع', VOID: 'ملغاة', REFUNDED: 'مستردة',
}
const INVOICE_TYPE_LABELS: Record<InvoicePublic['invoiceType'], string> = { ORDER: 'فاتورة الخدمة', DEBIT_NOTE: 'إشعار مدين', CREDIT_NOTE: 'إشعار دائن' }

/** One table row: an invoice (with its receipt, if paid) or a receipt that belongs to no invoice. */
export interface DocumentRow {
  key: string
  title: string                 // "فاتورة الخدمة #ف-١٠١٨"
  amount: Decimal
  currencyCode: string
  state: InvoicePaymentState
  receiptNumber?: string
  invoice?: InvoicePublic
  receipt?: ReceiptPublic
}

/** Payment state is derived from contract fields only (invoice status/type + effective receipt amounts). */
export function buildDocumentRows(invoices: InvoicePublic[], receipts: ReceiptPublic[]): DocumentRow[] {
  const rows: DocumentRow[] = invoices.map((invoice) => {
    const forInvoice = receipts.filter((r) => r.invoiceId === invoice.id && r.purpose === 'SERVICE')
    const paid = forInvoice.reduce((sum, r) => sum + Number(r.effectiveAmount), 0)
    const state: InvoicePaymentState =
      invoice.status === 'VOID' ? 'VOID'
      : invoice.invoiceType === 'CREDIT_NOTE' ? 'REFUNDED'
      : paid >= Number(invoice.serviceTotal) && paid > 0 ? 'PAID' : 'AWAITING_PAYMENT'
    return { key: invoice.id, title: `${INVOICE_TYPE_LABELS[invoice.invoiceType]} ${formatNumber(invoice.invoiceNumber)}`, amount: invoice.serviceTotal, currencyCode: invoice.currencyCode, state, receiptNumber: forInvoice[0]?.receiptNumber, invoice, receipt: forInvoice[0] }
  })
  const attached = new Set(rows.flatMap((r) => (r.receipt ? [r.receipt.id] : [])))
  receipts.filter((r) => !attached.has(r.id)).forEach((receipt) => rows.push({
    key: receipt.id, title: `${receipt.purpose === 'DEPOSIT' ? 'إيصال ضمان' : 'إيصال دفع'}${receipt.receiptNumber ? ` ${formatNumber(receipt.receiptNumber)}` : ''}`,
    amount: receipt.effectiveAmount, currencyCode: receipt.currencyCode, state: 'PAID', receiptNumber: receipt.receiptNumber, receipt,
  }))
  return rows
}

/* ---------- guarantee (deposit) ---------- */
export type GuaranteeState = 'ACTIVE' | 'UNDER_REVIEW' | 'PROCESSING' | 'REFUNDED'
export const GUARANTEE_LABELS: Record<GuaranteeState, string> = {
  ACTIVE: 'ضمان نشط', UNDER_REVIEW: 'قيد مراجعة الاسترداد', PROCESSING: 'قيد المعالجة', REFUNDED: 'مسترد',
}
export const GUARANTEE_NOTES: Record<GuaranteeState, string> = {
  ACTIVE: 'الضمان محفوظ حتى إرجاع الصناديق وفحصها.',
  UNDER_REVIEW: 'يُسترد الضمان بعد فحص الحالة وتأكيد خلو الصناديق من التلف.',
  PROCESSING: 'جارٍ تنفيذ استرداد الضمان.',
  REFUNDED: 'تم استرداد الضمان.',
}
/** Deposit state is separate from order state and from quote state (spec 10.4). */
export function guaranteeState(deposit: DepositPublicView, order: OrderDetail): GuaranteeState {
  if (deposit.settlement?.status === 'COMPLETED' || (Number(deposit.refunded) > 0 && Number(deposit.refundDue) === 0 && Number(deposit.refundPending) === 0)) return 'REFUNDED'
  if (Number(deposit.refundPending) > 0 || deposit.settlement?.status === 'APPROVED') return 'PROCESSING'
  if (deposit.disputed || ['RETURN_INSPECTION', 'COMPLETED', 'CLOSED'].includes(order.status)) return 'UNDER_REVIEW'
  return 'ACTIVE'
}
/** Amount shown beside the state: what is refundable now, else what is held. */
export function guaranteeAmount(deposit: DepositPublicView, state: GuaranteeState): string {
  if (state === 'REFUNDED') return deposit.refunded
  if (state === 'ACTIVE') return deposit.effectiveHeld
  return String(Number(deposit.refundDue) + Number(deposit.refundPending))
}

/* ---------- stats ---------- */
export interface StatCardData { id: 'active' | 'inspections' | 'offers' | 'guarantee'; label: string; value: string; caption: string; tab: 'requests' | 'quotes' | 'guarantee' }

export function buildStats(bundles: OrderBundle[], now = Date.now()): StatCardData[] {
  const active = bundles.filter((b) => isActive(b.detail.status))
  const upcoming = bundles
    .filter((b) => b.detail.appointment?.kind === 'ASSESSMENT' && !isTerminal(b.detail.status) && new Date(b.detail.appointment.window.startAt).getTime() > now)
    .map((b) => b.detail.appointment!)
    .sort((a, b) => a.window.startAt.localeCompare(b.window.startAt))
  // An order "waits for an answer" while any offer on it is still open to a decision.
  const waiting = bundles.filter((b) => {
    if (!isActive(b.detail.status)) return false
    const g = groupQuotes(b.quotes)
    return g.primary?.status === 'ACTIVE' || g.alternatives.length > 0
  }).length
  const deposits = bundles.flatMap((b) => (b.deposit ? [{ deposit: b.deposit, state: guaranteeState(b.deposit, b.detail) }] : []))
    .filter((d) => d.state !== 'ACTIVE')
  const refundTotal = deposits.reduce((sum, d) => sum + Number(guaranteeAmount(d.deposit, d.state)), 0)
  const currency = deposits[0]?.deposit.currencyCode ?? 'SYP'
  const pendingRefund = deposits.some((d) => d.state !== 'REFUNDED')

  const only = active.length === 1 ? active[0].detail : null
  return [
    { id: 'active', label: 'الطلبات النشطة', value: toArabicDigits(active.length), tab: 'requests',
      caption: only ? [only.service.nameAr, only.package?.nameAr].filter(Boolean).join(' · ') : active.length ? 'عدة طلبات قيد المتابعة' : 'لا توجد طلبات نشطة' },
    { id: 'inspections', label: 'المعاينات القادمة', value: toArabicDigits(upcoming.length), tab: 'requests',
      caption: upcoming[0] ? `${formatDayMonth(upcoming[0].window.startAt)} · ${formatTime(upcoming[0].window.startAt)}` : 'لا توجد معاينات مجدولة' },
    { id: 'offers', label: 'عروض بانتظار الرد', value: toArabicDigits(waiting), tab: 'quotes',
      caption: waiting ? 'راجع تفاصيل العرض أدناه' : 'لا توجد عروض بانتظار ردك' },
    { id: 'guarantee', label: 'الضمان المسترد', value: formatMoney(refundTotal, currency), tab: 'guarantee',
      caption: deposits.length ? `${deposits.length > 1 ? 'للطلبات السابقة' : 'للطلب السابق'} · ${pendingRefund ? 'قيد المراجعة' : 'تم الاسترداد'}` : 'لا يوجد ضمان قيد الاسترداد' },
  ]
}

/** The order opened by default: the most relevant open order, else the newest. */
export function defaultOrderId(bundles: OrderBundle[]): string | undefined {
  return (bundles.find((b) => isActive(b.detail.status)) ?? bundles[0])?.detail.id
}
