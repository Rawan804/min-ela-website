import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../auth/hooks/useAuth'
import { useServices } from '../../catalog/hooks/useCatalog'
import { serviceIdFromSlug } from '../../booking/constants'
import { PageSkeleton } from '../../../shared/components/LoadingSkeletons'
import { deleteDraft, restartDraft } from '../api/ordersApi'
import OrderCard from '../components/OrderCard'
import OrderTabs, { type OrderTab } from '../components/OrderTabs'
import { orderKeys, useOrders } from '../hooks/useOrders'
import type { OrderSummary } from '../types/order.types'
import { orderErrorInfo } from '../utils/orderErrors'

const PAGE_SIZE = 8

export default function OrdersPage() {
  const [tab, setTab] = useState<OrderTab>('all')
  const [page, setPage] = useState(1)
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<OrderSummary | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const auth = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const services = useServices()
  const query = { page, limit: PAGE_SIZE, ...(tab === 'drafts' ? { status: 'DRAFT' as const } : {}) }
  const ordersQuery = useOrders(query, auth.isReady && auth.isAuthenticated)
  const orders = ordersQuery.data?.items ?? []

  const chooseTab = (next: OrderTab) => {
    setTab(next)
    setPage(1)
    setActionError(null)
  }

  const resume = (order: OrderSummary) => {
    const service = services.data?.find((item) => item.id === order.serviceId)
    if (!service) {
      setActionError('تعذر تحديد خدمة هذه المسودة. أعد تحميل قائمة الخدمات وحاول مجدداً.')
      return
    }
    const bookingService = serviceIdFromSlug(service.slug)
    if (!bookingService) {
      setActionError('لا يمكن استكمال مسودة هذه الخدمة من واجهة الحجز الحالية.')
      return
    }
    navigate(`/book/${bookingService}?draftId=${encodeURIComponent(order.id)}`)
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return
    const order = pendingDelete
    setBusyOrderId(order.id)
    setActionError(null)
    try {
      await deleteDraft(order.id, order.version)
      setPendingDelete(null)
      setNotice('تم حذف المسودة.')
      if (orders.length === 1 && page > 1) setPage((value) => Math.max(1, value - 1))
      await queryClient.invalidateQueries({ queryKey: orderKeys.all })
    } catch (reason) {
      setActionError(orderErrorInfo(reason, 'delete').message)
    } finally {
      setBusyOrderId(null)
    }
  }

  const restart = async (order: OrderSummary) => {
    setBusyOrderId(order.id)
    setActionError(null)
    try {
      const restarted = await restartDraft(order.id, order.version)
      await queryClient.invalidateQueries({ queryKey: orderKeys.all })
      const service = services.data?.find((item) => item.id === restarted.serviceId)
      if (!service) {
        setNotice('أُعيدت المسودة، لكن تعذر تحديد رابط خدمتها. حدّث قائمة الطلبات للمتابعة.')
        return
      }
      const bookingService = serviceIdFromSlug(service.slug)
      if (!bookingService) {
        setNotice('أُعيدت المسودة، لكن لا يمكن استكمال هذه الخدمة من واجهة الحجز الحالية.')
        return
      }
      navigate(`/book/${bookingService}?draftId=${encodeURIComponent(restarted.id)}`)
    } catch (reason) {
      setActionError(orderErrorInfo(reason, 'restart').message)
    } finally {
      setBusyOrderId(null)
    }
  }

  if (!auth.isReady) return <div className="page-shell"><PageSkeleton label="جارٍ التحقق من الحساب" /></div>

  return (
    <div className="page-shell" dir="rtl">
      <p className="page-crumbs">حسابي / طلباتي</p>
      <h1 className="page-title">طلباتي</h1>
      <p className="page-lead">تابع طلباتك واستكمل المسودات المحفوظة في حسابك.</p>

      {!auth.isAuthenticated ? (
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card mt-8 text-center">
          <h2 className="text-xl font-extrabold">سجّل الدخول لعرض طلباتك</h2>
          <p className="mt-2 text-navy/65">طلباتك ومسوداتك محفوظة بأمان في حسابك.</p>
          <Link to="/login" className="btn-coral mt-5 inline-flex">تسجيل الدخول</Link>
        </motion.section>
      ) : (
        <>
          <OrderTabs active={tab} onChange={chooseTab} />

          {actionError && <p role="alert" className="card mt-5 border border-coral/30 text-coral">{actionError}</p>}
          {notice && <p role="status" className="card mt-5">{notice}</p>}
          {services.isError && <p role="alert" className="card mt-5">تعذر تحميل تعريف الخدمات، لذلك أُخفيت إجراءات استكمال المسودات. <button type="button" className="underline" onClick={() => void services.refetch()}>إعادة المحاولة</button></p>}
          {ordersQuery.isPending && <PageSkeleton label="جارٍ تحميل الطلبات" />}
          {ordersQuery.isError && (
            <div className="card mt-6" role="alert">
              <p className="font-bold text-coral">تعذر تحميل طلباتك من الخادم.</p>
              <button type="button" className="btn-light mt-4" onClick={() => void ordersQuery.refetch()}>إعادة المحاولة</button>
            </div>
          )}
          {ordersQuery.isSuccess && orders.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card mt-6 text-center">
              <h2 className="text-lg font-extrabold">{tab === 'drafts' ? 'لا توجد مسودات محفوظة' : 'لا توجد طلبات بعد'}</h2>
              <p className="mt-2 text-navy/60">{tab === 'drafts' ? 'ستظهر هنا المسودات التي تبدأها ويمكنك استكمالها لاحقاً.' : 'ابدأ باختيار الخدمة المناسبة وسنحفظ تقدمك كمسودة.'}</p>
              <Link to="/book" className="btn-coral mt-5 inline-flex">استعراض الخدمات</Link>
            </motion.div>
          )}
          {ordersQuery.isSuccess && orders.length > 0 && (
            <>
              <AnimatePresence mode="popLayout">
                {orders.map((order) => {
                  const service = services.data?.find((item) => item.id === order.serviceId)
                  return (
                    <OrderCard
                      key={order.id}
                      order={order}
                      serviceName={service?.nameAr ?? `الخدمة ${order.serviceId}`}
                      onResume={order.status === 'DRAFT' ? () => resume(order) : undefined}
                      onRestart={order.status === 'DRAFT' ? () => void restart(order) : undefined}
                      onDelete={order.status === 'DRAFT' ? () => { setActionError(null); setPendingDelete(order) } : undefined}
                      busy={busyOrderId === order.id || services.isPending || services.isError}
                    />
                  )
                })}
              </AnimatePresence>
              <div className="mt-6 flex items-center justify-center gap-4">
                <button type="button" className="btn-light" disabled={page <= 1 || ordersQuery.isFetching} onClick={() => setPage((value) => Math.max(1, value - 1))}>السابق</button>
                <span className="text-sm font-bold">{ordersQuery.data.page} / {Math.max(ordersQuery.data.totalPages, 1)}</span>
                <button type="button" className="btn-light" disabled={page >= ordersQuery.data.totalPages || ordersQuery.isFetching} onClick={() => setPage((value) => value + 1)}>التالي</button>
              </div>
            </>
          )}
        </>
      )}

      <AnimatePresence>
        {pendingDelete && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busyOrderId) setPendingDelete(null)
          }}>
            <motion.div role="dialog" aria-modal="true" aria-labelledby="delete-draft-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl" initial={{ y: 12, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 8, opacity: 0 }}>
              <h2 id="delete-draft-title" className="text-xl font-extrabold">حذف المسودة؟</h2>
              <p className="mt-3 text-navy/65">سيتم حذف المسودة {pendingDelete.orderNumber} ولا يمكن التراجع عن ذلك.</p>
              {actionError && <p role="alert" className="mt-3 text-sm text-coral">{actionError}</p>}
              <div className="mt-6 flex gap-3">
                <button type="button" className="btn-coral" disabled={Boolean(busyOrderId)} onClick={() => void confirmDelete()}>{busyOrderId ? 'جارٍ الحذف…' : 'حذف المسودة'}</button>
                <button type="button" className="btn-light" disabled={Boolean(busyOrderId)} onClick={() => setPendingDelete(null)}>إلغاء</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
