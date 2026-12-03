import { useState } from 'react'
import { useOrders } from '../hooks/useOrders'
import OrderTabs from '../components/OrderTabs'
import OrderCard from '../components/OrderCard'
import type { OrderTab } from '../types/order.types'
export default function OrdersPage() {
  const [tab, setTab] = useState<OrderTab>('current')
  const { data: orders = [], isLoading } = useOrders(tab)
  return <div className="page-shell">
    <p className="page-crumbs">حسابي / طلباتي</p><h1 className="page-title">طلباتي</h1>
    <p className="page-lead">كل تفاصيل نقلتك في مكان واحد، من الجدولة حتى إرجاع آخر صندوق.</p>
    <p role="note" className="card mt-5 text-sm">عرض تجريبي محلي للطلبات؛ لا توجد واجهة طلبات في Backend ولا تم إرسال هذه البيانات إليه.</p>
    <OrderTabs active={tab} onChange={setTab} />
    {isLoading && <p className="mt-10">جارٍ التحميل...</p>}
    {!isLoading && !orders.length && <div className="card mt-8 text-center">لا توجد طلبات سابقة بعد.</div>}
    {orders.map(order => <OrderCard key={order.id} order={order} />)}
    <p className="mt-6 text-xs">خصوصيتك أولاً: نعرض لك حالة طلبك وتفاصيل خدمتك فقط.</p></div>
}
