/**
 * MOCK DATA ONLY — fixtures that mirror the backend shapes. Every amount, number and date is a fixture
 * (spec 10.2: "fixtures, not seed IDs"); the real server owns pricing, numbering and status.
 */
import type {
  AccountQuote, DepositPublicView, InvoicePublic, MeView, OrderDetail, ReceiptPublic,
} from '../types/account.types'

export const CURRENCY = 'SYP'
const at = (date: string, time: string) => `${date}T${time}:00+03:00`

export const seedMe = (): MeView => ({
  id: 'user-1', firstName: 'أحمد', lastName: 'العلي', email: 'ahmad@example.com', phone: '+963900000000', role: 'CUSTOMER', status: 'ACTIVE',
})

/** Order #1042: Full Moving, inspection scheduled, first offer waiting for the customer's answer. */
export const seedOrder1042 = (): OrderDetail => ({
  id: 'order-1042', orderNumber: '1042',
  service: { id: 4, code: 'FULL_MOVING', nameAr: 'النقل الكامل' },
  package: { id: 'family', nameAr: 'الباقة العائلية' },
  status: 'AWAITING_INSPECTION', displayStatus: 'معاينة مجدولة', version: 3,
  createdAt: at('2026-12-01', '09:30'), updatedAt: at('2026-12-02', '08:00'),
  stops: [
    { stopType: 'PICKUP', areaId: '101', areaName: 'المزة', window: { startAt: at('2026-12-14', '09:00'), endAt: at('2026-12-14', '12:00') } },
    { stopType: 'DROPOFF', areaId: '102', areaName: 'كفرسوسة' },
  ],
  milestones: [],
  appointment: { kind: 'ASSESSMENT', status: 'CONFIRMED', window: { startAt: at('2026-12-08', '10:00'), endAt: at('2026-12-08', '12:00') }, areaId: '101', areaName: 'المزة' },
  allowedActions: ['CANCEL', 'ACCEPT_QUOTE', 'REJECT_QUOTE', 'RESCHEDULE_APPOINTMENT'],
})

export const seedQuotes1042 = (): AccountQuote[] => {
  const base = { orderId: 'order-1042', quoteType: 'FINAL' as const, status: 'ACTIVE' as const, baseOrderVersion: 3, currencyCode: CURRENCY, subtotal: '1200000', surchargeTotal: '0', discountTotal: '0', taxTotal: '0', depositTotal: '0' }
  return [
    { ...base, id: 'quote-1042-a', quoteNo: 'ع-1042', requestHash: 'hash-1042-a', expiresAt: at('2026-12-10', '23:59'), serviceTotal: '1200000', grandTotal: '1200000', lines: [], relation: 'PRIMARY', title: 'العرض الأولي', agreementSummary: 'يشمل التعبئة والفك والتركيب والنقل · ٣٠٠ صندوقًا لمدة ٧ أيام', allowedActions: ['ACCEPT', 'REJECT'] },
    { ...base, id: 'quote-1042-b', quoteNo: 'ع-1042-ب', requestHash: 'hash-1042-b', expiresAt: at('2026-12-10', '23:59'), subtotal: '1100000', serviceTotal: '1100000', grandTotal: '1100000', lines: [], relation: 'ALTERNATIVE', title: 'موعد مرن · نفس نطاق الخدمة', agreementSummary: 'شامل التعبئة والفك والتركيب', proposedWindow: { startAt: at('2026-12-15', '09:00'), endAt: at('2026-12-15', '12:00') }, allowedActions: ['ACCEPT', 'REJECT'] },
    { ...base, id: 'quote-1042-c', quoteNo: 'ع-1042-ج', requestHash: 'hash-1042-c', expiresAt: at('2026-12-10', '23:59'), subtotal: '950000', serviceTotal: '950000', grandTotal: '950000', lines: [], relation: 'ALTERNATIVE', title: 'بدون خدمة التعبئة', agreementSummary: 'تتولى تعبئة الصناديق بنفسك', proposedWindow: { startAt: at('2026-12-14', '09:00'), endAt: at('2026-12-14', '12:00') }, allowedActions: ['ACCEPT', 'REJECT'] },
  ]
}

/** Order #1018: completed box rental, deposit refund under review. */
export const seedOrder1018 = (): OrderDetail => ({
  id: 'order-1018', orderNumber: '1018',
  service: { id: 1, code: 'BOX_RENTAL', nameAr: 'تأجير الصناديق' },
  status: 'COMPLETED', displayStatus: 'مكتمل', version: 9,
  createdAt: at('2026-11-10', '11:00'), updatedAt: at('2026-11-28', '14:00'),
  stops: [
    { stopType: 'BOX_DELIVERY', areaId: '101', areaName: 'المزة', window: { startAt: at('2026-11-14', '09:00'), endAt: at('2026-11-14', '11:00') } },
    { stopType: 'BOX_RETURN_PICKUP', areaId: '101', areaName: 'المزة', window: { startAt: at('2026-11-28', '09:00'), endAt: at('2026-11-28', '11:00') } },
  ],
  milestones: [], appointment: null, boxesSummary: { total: 30, returned: 30 }, allowedActions: [],
})

export const seedInvoices1018 = (): InvoicePublic[] => [{
  id: 'inv-1018', invoiceNumber: 'ف-1018', invoiceType: 'ORDER', status: 'ISSUED', orderId: 'order-1018', currencyCode: CURRENCY,
  serviceTotal: '400000', depositAmountSnapshot: '150000', issuedAt: at('2026-11-28', '12:00'),
  downloadUrl: mockDocumentUrl('فاتورة الخدمة ف-1018'),
}]

export const seedReceipts1018 = (): ReceiptPublic[] => [{
  id: 'rec-1018', orderId: 'order-1018', purpose: 'SERVICE', originalAmount: '400000', effectiveAmount: '400000', currencyCode: CURRENCY,
  paidAt: at('2026-11-28', '12:30'), invoiceId: 'inv-1018', receiptNumber: 'إ-1018', downloadUrl: mockDocumentUrl('إيصال الدفع إ-1018'),
}]

export const seedDeposit1018 = (): DepositPublicView => ({
  orderId: 'order-1018', currencyCode: CURRENCY, requiredDeposit: '150000', actualCollected: '150000', effectiveHeld: '150000',
  deductions: '0', refundDue: '150000', refundPending: '0', refunded: '0', settlement: null, disputed: false,
})

/** Mock-only stand-in for the signed document URL the real API will return. */
function mockDocumentUrl(title: string): string {
  const text = `${title}\nنسخة تجريبية من بيانات وهمية — تُستبدل برابط المستند الحقيقي القادم من الخادم.`
  return `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`
}
