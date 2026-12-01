/**
 * MOCK DATA ONLY. Mirrors response shapes of the real backend.
 * Every amount and ID below is a FIXTURE (spec 10.2: "fixtures, not seed IDs"); the real server owns pricing.
 */
import type { QuoteLineView, QuoteView, Window, WindowPhase } from './booking.api.types'

export const MOCK_LATENCY_MS = 450
export const CURRENCY = 'SYP'
const OFFSET = '+03:00'

/** TODO(API): service IDs come from GET /services. */
export const MOCK_SERVICE_IDS = { boxes: 1, 'boxes-move': 2, furniture: 3, full: 4 } as const

const WINDOW_HOURS: Record<WindowPhase, Array<[string, string]>> = {
  DELIVERY: [['09:00', '11:00'], ['11:00', '13:00'], ['16:00', '18:00']],
  RETURN: [['09:00', '11:00'], ['11:00', '13:00'], ['16:00', '18:00']],
  MOVE: [['08:00', '10:00'], ['10:00', '12:00'], ['14:00', '16:00']],
  ASSESSMENT: [['10:00', '12:00'], ['12:00', '14:00'], ['16:00', '18:00']],
}

export function mockWindows(date: string, phase: WindowPhase): Window[] {
  return WINDOW_HOURS[phase].map(([from, to]) => ({ startAt: `${date}T${from}:00${OFFSET}`, endAt: `${date}T${to}:00${OFFSET}` }))
}

/** Placeholder lookup standing in for the server calculator (coefficients are an open decision in the spec). */
const ROOM_FACTOR: Record<'low' | 'medium' | 'high', number> = { low: 6, medium: 10, high: 14 }
export function mockEstimate(rooms: number, density: 'low' | 'medium' | 'high', office: boolean) {
  return Math.max(1, Math.round(rooms * ROOM_FACTOR[density] * (office ? 1.2 : 1)))
}

export interface MockPackage { id: string; fixturePrice?: string }
export const MOCK_PACKAGE_PRICES: Record<string, string | undefined> = { light: '650000', family: '1200000' }

const line = (no: number, type: QuoteLineView['lineType'], description: string, total: string): QuoteLineView =>
  ({ id: `line-${no}`, lineNo: no, lineType: type, description, lineTotal: total })

export function mockQuoteLines(serviceKey: keyof typeof MOCK_SERVICE_IDS, opts: { tripCount?: number; packageId?: string }): QuoteLineView[] {
  switch (serviceKey) {
    case 'boxes': return [line(1, 'BASE', 'تأجير الصناديق', '300000'), line(2, 'BASE', 'التوصيل والاسترجاع', '100000'), line(3, 'DEPOSIT', 'ضمان صناديق مسترد', '150000')]
    case 'boxes-move': return [line(1, 'BASE', 'تأجير الصناديق', '300000'), line(2, 'BASE', 'التوصيل والاسترجاع', '100000'), line(3, 'BASE', 'النقل من الانطلاق إلى الوجهة', '250000'), line(4, 'DEPOSIT', 'ضمان صناديق مسترد', '150000')]
    case 'furniture': { const trips = opts.tripCount ?? 1; return [line(1, 'BASE', `عدد النقلات: ${trips}`, String(trips * 250000))] }
    case 'full': return [line(1, 'BASE', 'الباقة المختارة', MOCK_PACKAGE_PRICES[opts.packageId ?? ''] ?? '0'), line(2, 'DEPOSIT', 'ضمان صناديق مسترد', '150000')]
  }
}

export function mockQuote(orderId: string, version: number, lines: QuoteLineView[]): QuoteView {
  const sum = (t: QuoteLineView['lineType']) => lines.filter((l) => l.lineType === t).reduce((a, l) => a + Number(l.lineTotal), 0)
  const service = sum('BASE')
  return {
    id: `quote-${orderId}`, orderId, quoteNo: 'Q-MOCK-0001', quoteType: 'FINAL', status: 'ACTIVE',
    baseOrderVersion: version, requestHash: `mock-hash-${orderId}-${version}`,
    expiresAt: new Date(Date.now() + 48 * 3600_000).toISOString(), currencyCode: CURRENCY,
    subtotal: String(service), surchargeTotal: '0', discountTotal: '0', taxTotal: '0',
    serviceTotal: String(service), depositTotal: String(sum('DEPOSIT')), grandTotal: String(service + sum('DEPOSIT')), lines,
  }
}
