import { useQuery } from '@tanstack/react-query'
import { fetchOrders } from '../api/ordersApi'
import type { OrdersQuery } from '../types/order.types'

export const orderKeys = {
  all: ['orders'] as const,
  list: (query: OrdersQuery) => ['orders', 'list', query] as const,
  draft: (orderId: string) => ['orders', 'draft', orderId] as const,
}

export function useOrders(query: OrdersQuery, enabled = true) {
  return useQuery({
    queryKey: orderKeys.list(query),
    queryFn: () => fetchOrders(query),
    enabled,
  })
}
