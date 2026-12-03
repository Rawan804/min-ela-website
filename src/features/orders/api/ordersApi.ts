import { mockBoxItems, mockOrders } from '../mock/orders.mock'
import type { OrderTab } from '../types/order.types'
const respond = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 400))
/** Customer orders and box contents are not in the backend; these fixtures are local-only. */
export const fetchOrders = (tab: OrderTab) => respond(tab === 'current' ? mockOrders : [])
export const fetchBoxItems = () => respond(mockBoxItems)
