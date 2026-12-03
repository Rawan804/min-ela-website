/**
 * In-memory backend simulator. It plays the server's role: it owns statuses, versions, milestones and
 * allowedActions, and answers with the same shapes/errors the spec describes (409 on stale versions, etc.).
 * UI code must never copy any of this logic.
 *
 * QA scenarios via URL: ?mock=empty (no orders) · ?mock=error (first load fails) · ?mock=slow (2s latency).
 */
import type {
  AccountApi, AccountQuote, MilestoneCode, MilestoneState, OrderDetail, OrderMilestone, OrderStatus,
} from '../types/account.types'
import { ApiError } from './apiError'
import {
  seedDeposit1018, seedInvoices1018, seedMe, seedOrder1018, seedOrder1042, seedQuotes1042, seedReceipts1018,
} from './account.mock.data'

const scenario = () => { try { return new URLSearchParams(window.location.search).get('mock') } catch { return null } }
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, scenario() === 'slow' ? 2000 : 350))
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T

/* ---------- server-side rules (mock) ---------- */
const TERMINAL: OrderStatus[] = ['COMPLETED', 'CLOSED', 'CANCELLED']
const DISPLAY: Record<OrderStatus, string> = {
  DRAFT: 'مسودة', AWAITING_INSPECTION: 'معاينة مجدولة', AWAITING_APPROVAL: 'بانتظار موافقتك', CONFIRMED: 'مؤكد', SCHEDULED: 'مجدول',
  IN_PROGRESS: 'قيد التنفيذ', RETURN_INSPECTION: 'فحص الصناديق', COMPLETED: 'مكتمل', CLOSED: 'مغلق', CANCELLED: 'ملغى',
}

/** Which stages each service goes through, and how far an order status has progressed along them. */
const PATHS: Record<OrderDetail['service']['code'], MilestoneCode[]> = {
  FULL_MOVING: ['RECEIVED', 'INSPECTION', 'APPROVAL', 'TRANSPORT_DAY', 'COMPLETED'],
  FURNITURE_MOVING: ['RECEIVED', 'APPROVAL', 'TRANSPORT_DAY', 'COMPLETED'],
  BOX_RENTAL: ['RECEIVED', 'APPROVAL', 'DELIVERY', 'RETURN_INSPECTION', 'COMPLETED'],
  BOX_RENTAL_MOVING: ['RECEIVED', 'APPROVAL', 'DELIVERY', 'TRANSPORT_DAY', 'RETURN_INSPECTION', 'COMPLETED'],
}
const CURRENT_AT: Partial<Record<OrderStatus, MilestoneCode[]>> = {
  DRAFT: ['RECEIVED'], AWAITING_INSPECTION: ['INSPECTION'], AWAITING_APPROVAL: ['APPROVAL'],
  CONFIRMED: ['DELIVERY', 'TRANSPORT_DAY'], SCHEDULED: ['DELIVERY', 'TRANSPORT_DAY'], IN_PROGRESS: ['TRANSPORT_DAY', 'DELIVERY'],
  RETURN_INSPECTION: ['RETURN_INSPECTION'], COMPLETED: ['COMPLETED'], CLOSED: ['COMPLETED'],
}

function buildMilestones(order: OrderDetail, inspectionSkipped: boolean): OrderMilestone[] {
  const path = PATHS[order.service.code].filter((code) => !(code === 'INSPECTION' && inspectionSkipped))
  const transport = order.stops.find((s) => s.stopType === 'PICKUP' || s.stopType === 'BOX_DELIVERY')?.window?.startAt
  const done = order.status === 'COMPLETED' || order.status === 'CLOSED'
  const currentCode = path.find((code) => CURRENT_AT[order.status]?.includes(code)) ?? path[0]
  const currentIndex = path.indexOf(currentCode)
  return path.map((code, index) => {
    const state: MilestoneState = done || index < currentIndex ? 'DONE' : index === currentIndex ? 'CURRENT' : 'UPCOMING'
    const at = (code === 'TRANSPORT_DAY' || code === 'DELIVERY') ? transport : undefined
    return { code, state: order.status === 'COMPLETED' && code === 'COMPLETED' ? 'DONE' : state, ...(at ? { at } : {}) }
  })
}

function allowedActionsFor(order: OrderDetail, quotes: AccountQuote[]): OrderDetail['allowedActions'] {
  if (TERMINAL.includes(order.status)) return []
  const actions: OrderDetail['allowedActions'] = ['CANCEL']
  if (quotes.some((q) => q.status === 'ACTIVE' && q.quoteType === 'FINAL')) actions.push('ACCEPT_QUOTE', 'REJECT_QUOTE')
  if (order.appointment && order.status === 'AWAITING_INSPECTION') actions.push('RESCHEDULE_APPOINTMENT')
  return actions
}

/* ---------- in-memory store ---------- */
interface Db {
  orders: Map<string, OrderDetail>
  quotes: Map<string, AccountQuote[]>
  inspectionSkipped: Set<string>
  idempotency: Map<string, unknown>
  failedOnce: boolean
}
const db: Db = { orders: new Map(), quotes: new Map(), inspectionSkipped: new Set(), idempotency: new Map(), failedOnce: false }

function refresh(order: OrderDetail): OrderDetail {
  order.displayStatus = DISPLAY[order.status]
  order.milestones = buildMilestones(order, db.inspectionSkipped.has(order.id))
  order.allowedActions = allowedActionsFor(order, db.quotes.get(order.id) ?? [])
  order.updatedAt = new Date().toISOString()
  return order
}

const seedOnce = () => {
  if (db.orders.size) return
  const o1042 = seedOrder1042(); const o1018 = seedOrder1018()
  db.quotes.set(o1042.id, seedQuotes1042()); db.quotes.set(o1018.id, [])
  db.orders.set(o1042.id, o1042); db.orders.set(o1018.id, o1018)
  db.orders.forEach(refresh)
  // keep the seeded value of 1042's actions (the fixture already matches the rules above)
}

const order = (id: string): OrderDetail => {
  seedOnce()
  const found = db.orders.get(id)
  if (!found) throw new ApiError('RESOURCE_NOT_FOUND', 'الطلب غير موجود', 404)
  return found
}
const requireVersion = (o: OrderDetail, expected: number) => {
  if (o.version !== expected) throw new ApiError('ORDER_VERSION_CONFLICT', 'تغير الطلب، حدّث التفاصيل ثم أعد المحاولة', 409, { currentVersion: o.version })
}
const bump = (o: OrderDetail) => { o.version += 1; return refresh(o) }

const replay = async <T,>(key: string, run: () => T): Promise<T> => {
  if (db.idempotency.has(key)) return clone(db.idempotency.get(key) as T)
  const result = run(); db.idempotency.set(key, clone(result)); return clone(result)
}

/* ---------- AccountApi (mock) ---------- */
export const mockAccountApi: AccountApi = {
  async fetchMe() { await wait(); return seedMe() },

  async fetchOrders() {
    await wait(); seedOnce()
    if (scenario() === 'error' && !db.failedOnce) { db.failedOnce = true; throw new ApiError('SERVICE_UNAVAILABLE', 'الخدمة غير متاحة مؤقتاً', 503) }
    if (scenario() === 'empty') return []
    return clone([...db.orders.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
  },

  async fetchOrderDetail(orderId) { await wait(); return clone(order(orderId)) },
  async fetchOrderQuotes(orderId) { await wait(); order(orderId); return clone(db.quotes.get(orderId) ?? []) },
  async fetchInvoices(orderId) { await wait(); order(orderId); return orderId === 'order-1018' ? seedInvoices1018() : [] },
  async fetchReceipts(orderId) { await wait(); order(orderId); return orderId === 'order-1018' ? seedReceipts1018() : [] },
  async fetchDeposit(orderId) { await wait(); order(orderId); return orderId === 'order-1018' ? seedDeposit1018() : null },

  async acceptQuote(orderId, quote, input, key) {
    await wait()
    return replay(key, () => {
      const o = order(orderId); requireVersion(o, input.expectedVersion)
      const quotes = db.quotes.get(orderId) ?? []
      const target = quotes.find((q) => q.id === quote.id)
      if (!target) throw new ApiError('RESOURCE_NOT_FOUND', 'العرض غير موجود', 404)
      if (target.status !== 'ACTIVE') throw new ApiError('QUOTE_STALE', 'تغير هذا العرض', 409)
      if (target.requestHash !== input.requestHash) throw new ApiError('QUOTE_STALE', 'تغير هذا العرض', 409)
      quotes.forEach((q) => { if (q.id === target.id) q.status = 'ACCEPTED'; else if (q.status === 'ACTIVE') q.status = 'SUPERSEDED' })
      // Accepting before the visit makes the inspection unnecessary: the server drops it from the path.
      if (o.status === 'AWAITING_INSPECTION') { db.inspectionSkipped.add(o.id); o.appointment = null }
      o.status = 'CONFIRMED'
      bump(o)
      return { orderId, orderNumber: o.orderNumber, status: o.status, version: o.version, acceptedQuoteId: target.id }
    })
  },

  async rejectQuote(orderId, quoteId, input) {
    await wait()
    const o = order(orderId); requireVersion(o, input.expectedVersion)
    const quotes = db.quotes.get(orderId) ?? []
    const target = quotes.find((q) => q.id === quoteId)
    if (!target) throw new ApiError('RESOURCE_NOT_FOUND', 'العرض غير موجود', 404)
    if (target.status !== 'ACTIVE') throw new ApiError('QUOTE_STALE', 'تغير هذا العرض', 409)
    target.status = 'REJECTED' // the order stays active: rejecting a price is not cancelling (spec CUS-020)
    bump(o)
    return clone(target)
  },

  async cancelOrder(orderId, input, key) {
    await wait()
    return replay(key, () => {
      const o = order(orderId); requireVersion(o, input.expectedVersion)
      if (!o.allowedActions.includes('CANCEL')) throw new ApiError('INVALID_STATE_TRANSITION', 'لا يمكن إلغاء هذا الطلب', 409)
      o.status = 'CANCELLED'; o.appointment = null
      ;(db.quotes.get(orderId) ?? []).forEach((q) => { if (q.status === 'ACTIVE') q.status = 'SUPERSEDED' })
      return clone(bump(o))
    })
  },

  async rescheduleAppointment(orderId, input) {
    await wait()
    const o = order(orderId); requireVersion(o, input.expectedVersion)
    if (!o.appointment || !o.allowedActions.includes('RESCHEDULE_APPOINTMENT')) throw new ApiError('INVALID_STATE_TRANSITION', 'لا يمكن تعديل هذا الموعد', 409)
    o.appointment = { ...o.appointment, window: input.window, status: 'REQUESTED' }
    return clone(bump(o))
  },
}
