import type { OrderDetail } from '../types/account.types'
import { formatNumber } from '../utils/format'
import { orderSubtitle } from '../utils/orders'
import AppointmentCard from './AppointmentCard'
import OrderStatusChip from './OrderStatusChip'
import RequestTimeline from './RequestTimeline'

export default function RequestCard({ order, onReschedule }: { order: OrderDetail; onReschedule: () => void }) {
  return (
    <section className="acc-card acc-request" aria-labelledby={`acc-order-${order.id}`}>
      <header className="acc-card__head">
        <div>
          <h2 id={`acc-order-${order.id}`} className="acc-card__title">طلب {order.service.nameAr} <bdi className="acc-card__num">{formatNumber(order.orderNumber)}</bdi></h2>
          <p className="acc-card__sub">{orderSubtitle(order)}</p>
        </div>
        <OrderStatusChip status={order.status} label={order.displayStatus} />
      </header>
      <RequestTimeline milestones={order.milestones} appointment={order.appointment} cancelled={order.status === 'CANCELLED'} />
      <AppointmentCard order={order} onReschedule={onReschedule} />
    </section>
  )
}
