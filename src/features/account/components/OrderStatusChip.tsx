import type { OrderStatus } from '../types/account.types'

export default function OrderStatusChip({ status, label }: { status: OrderStatus; label: string }) {
  const tone = status === 'CANCELLED' ? 'cancelled' : status === 'COMPLETED' || status === 'CLOSED' ? 'done' : 'active'
  return <span className={`acc-chip acc-chip--${tone}`}>{label}</span>
}
