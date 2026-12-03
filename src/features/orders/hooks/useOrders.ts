import { useQuery } from '@tanstack/react-query'
import { fetchOrders } from '../api/ordersApi'
import type { OrderTab } from '../types/order.types'
export const useOrders = (tab: OrderTab) => useQuery({ queryKey: ['orders', tab], queryFn: () => fetchOrders(tab) })
