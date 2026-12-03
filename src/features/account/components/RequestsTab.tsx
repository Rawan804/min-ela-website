import { useState } from 'react'
import type { OrderDetail } from '../types/account.types'
import RequestCard from './RequestCard'
import RescheduleDialog from './RescheduleDialog'

export default function RequestsTab({ order }: { order: OrderDetail }) {
  const [rescheduling, setRescheduling] = useState(false)
  return (
    <>
      <RequestCard order={order} onReschedule={() => setRescheduling(true)} />
      {rescheduling && <RescheduleDialog order={order} onClose={() => setRescheduling(false)} />}
    </>
  )
}
