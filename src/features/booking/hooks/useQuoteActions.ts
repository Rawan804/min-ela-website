import { useBookingStore } from '../../../app/store/useBookingStore'
import { acceptQuote, createOrderDraft, rejectQuote, requestAssessment, requestQuote, saveAddress } from '../api/booking.api'
import type { Address } from '../api/booking.api.types'
import type { QuoteState, ServiceId } from '../types/booking.types'
import { buildOrderRequest, collectAddresses, needsAssessment, toAddressInput } from '../utils/orderRequest'
import { useCatalogServiceId } from './useCatalogServiceId'

const messageOf = (e: unknown) => (e instanceof Error && e.message ? 'تعذّر إتمام الطلب. حاول مرة أخرى.' : 'حدث خطأ غير متوقع.')

/** Orchestrates: save addresses → create DRAFT order → assessment OR quote. All calls go through api/. */
export function useQuoteActions(service: ServiceId) {
  const data = useBookingStore((s) => s.data)
  const quote = useBookingStore((s) => s.quote)
  const setQuote = useBookingStore((s) => s.setQuote)
  const serviceId = useCatalogServiceId(service)
  const set = (q: QuoteState) => setQuote(q)

  const submit = async () => {
    if (serviceId === undefined) return set({ status: 'error', message: 'تعذّر تحديد الخدمة من الخادم. أعد تحميل الصفحة وحاول مرة أخرى.' })
    set({ status: 'loading' })
    try {
      const saved = await Promise.all(collectAddresses(service, data).map(async ({ key, draft }) => [key, await saveAddress(toAddressInput(draft))] as const))
      const ids: Record<string, Address> = Object.fromEntries(saved)
      const order = await createOrderDraft(buildOrderRequest(service, serviceId, data, ids), service)
      if (needsAssessment(service, data)) {
        const assessed = await requestAssessment(order.id, order.version)
        return set({ status: 'assessment', order: assessed, message: 'هذه محاكاة محلية لطلب معاينة؛ لم يُرسل الطلب إلى الخادم.' })
      }
      const result = await requestQuote(order.id, order.version)
      if ('type' in result) {
        const assessed = await requestAssessment(order.id, order.version)
        return set({ status: 'assessment', order: assessed, message: result.message })
      }
      set({ status: 'quoted', order, quote: result })
    } catch (e) { set({ status: 'error', message: messageOf(e) }) }
  }

  const accept = async () => {
    if (quote.status !== 'quoted') return
    const { order, quote: q } = quote
    try {
      const confirmation = await acceptQuote(order.id, q, { expectedVersion: order.version, requestHash: q.requestHash, consent: true })
      set({ status: 'accepted', confirmation })
    } catch (e) { set({ status: 'error', message: messageOf(e) }) }
  }

  const reject = async () => {
    if (quote.status !== 'quoted') return
    try { await rejectQuote(quote.order.id, quote.quote); set({ status: 'rejected' }) } catch (e) { set({ status: 'error', message: messageOf(e) }) }
  }

  return { quote, submit, accept, reject }
}
