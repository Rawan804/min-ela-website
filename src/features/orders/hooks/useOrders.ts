import { useQuery } from '@tanstack/react-query'
import { fetchOrders } from '../api/ordersApi'
import type { OrdersQuery } from '../types/order.types'
import type { QuotesQuery } from '../types/quote.types'

export const orderKeys = {
  all: ['orders'] as const,
  list: (query: OrdersQuery) => ['orders', 'list', query] as const,
  draft: (orderId: string) => ['orders', 'draft', orderId] as const,
  /** GET /v1/orders/{orderId} (يعيد DraftDetails أو OrderDetails حسب الحالة). */
  details: (orderId: string) => ['orders', 'details', orderId] as const,
  timeline: (orderId: string) => ['orders', 'timeline', orderId] as const,
  /** بادئة كل ما يخص عروض طلب واحد (القائمة والتفاصيل). */
  quotes: (orderId: string) => ['orders', 'quotes', orderId] as const,
  quotesList: (orderId: string, query: QuotesQuery) => ['orders', 'quotes', orderId, 'list', query] as const,
  quote: (orderId: string, quoteId: string) => ['orders', 'quotes', orderId, 'detail', quoteId] as const,
}

export function useOrders(query: OrdersQuery, enabled = true) {
  return useQuery({
    queryKey: orderKeys.list(query),
    queryFn: () => fetchOrders(query),
    enabled,
  })
}
