import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import OrderStages from './OrderStages'
import TruckRoute from '../../../shared/components/TruckRoute'
import { ORDER_STAGES } from '../constants'
import type { Order } from '../types/order.types'
export default function OrderCard({ order }: { order: Order }) {
  return <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card page-block">
    <div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-2xl font-extrabold">طلبك رقم {order.id}</h2><span className="rounded-xl bg-teal px-8 py-2 font-bold">{order.status}</span></div>
    <p className="mt-2 text-lg font-bold text-coral">{order.service}</p>
    <OrderStages currentStage={order.currentStage} />
    <p className="mt-3 text-xs">آخر تحديث لحالة طلبك</p><h3 className="mt-1 text-xl font-extrabold">{ORDER_STAGES[order.currentStage]}</h3>
    <div className="mt-2 grid gap-1 text-sm md:grid-cols-2"><p>عنوان الانطلاق: {order.from}</p><p>عنوان الوصول: {order.to}</p><p>الموعد: {order.date}</p></div>
    <TruckRoute className="mt-1" />
    <div className="mt-3 grid gap-3 md:grid-cols-2"><Link to="/orders/box/24" className="btn-coral">عرض صناديقي QR</Link><Link to="/quote" className="btn-light">تفاصيل عرض السعر</Link></div></motion.section>
}
