import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageSkeleton } from '../../../shared/components/LoadingSkeletons'
import { useAuth } from '../../auth/hooks/useAuth'
import { serviceIdFromSlug } from '../../booking/constants'
import { toArabicDigits } from '../../booking/utils/bookingSchedule'
import { useServices } from '../../catalog/hooks/useCatalog'
import OrderTimeline from '../components/OrderTimeline'
import QuoteCard from '../components/QuoteCard'
import { useOrderDetails, useOrderTimeline } from '../hooks/useOrderDetails'
import { useOrderQuotes } from '../hooks/useOrderQuotes'
import { orderKeys } from '../hooks/useOrders'
import { isDraftDetails } from '../types/order.types'
import { orderErrorInfo } from '../utils/orderErrors'
import { formatDateTime, latestTimelineStatusEvent, ORDER_STATUS_LABELS } from '../utils/orderLabels'

const QUOTES_PAGE_SIZE = 20

/** متابعة طلب خرج من المسودة: تفاصيله المحفوظة، سجل أحداثه (Timeline)، وعروض الأسعار الصادرة له. */
export default function OrderDetailsPage() {
  const { orderId } = useParams()
  const auth = useAuth()
  const navigate = useNavigate()
  const services = useServices()
  const [quotesPage, setQuotesPage] = useState(1)
  const signedIn = auth.isReady && auth.isAuthenticated

  const details = useOrderDetails(orderId, signedIn)
  const order = details.data
  const isDraft = order ? isDraftDetails(order) : false
  // الـ Timeline والعروض لا معنى لهما قبل معرفة أن الطلب موجود وليس مسودة.
  const afterDraft = Boolean(order) && !isDraft
  const timeline = useOrderTimeline(orderId, signedIn && afterDraft)
  const latestTimelineStatus = latestTimelineStatusEvent(timeline.data ?? [])?.status
  const quotesQuery = { page: quotesPage, limit: QUOTES_PAGE_SIZE }
  const quotes = useOrderQuotes(orderId, quotesQuery, signedIn && afterDraft)
  const queryClient = useQueryClient()
  const currentStatus = order?.status
  const displayedStatus = latestTimelineStatus ?? currentStatus
  // عند تغيّر الحالة من الباك (مثل AWAITING_INSPECTION → AWAITING_APPROVAL) نعيد قراءة العروض والتايم لاين.
  useEffect(() => {
    if (!orderId || !currentStatus || currentStatus === 'DRAFT') return
    void queryClient.invalidateQueries({ queryKey: orderKeys.quotes(orderId) })
    void queryClient.invalidateQueries({ queryKey: orderKeys.timeline(orderId) })
  }, [orderId, currentStatus, queryClient])
  // إذا سبق سجل الحالة تفاصيل الطلب، أعد قراءة التفاصيل؛ اعرض انتقال السجل الحقيقي إلى أن تتطابق الاستجابة.
  useEffect(() => {
    if (!orderId || !currentStatus || !latestTimelineStatus || latestTimelineStatus === currentStatus) return
    void queryClient.invalidateQueries({ queryKey: orderKeys.details(orderId) })
    void queryClient.invalidateQueries({ queryKey: ['orders', 'list'] })
  }, [orderId, currentStatus, latestTimelineStatus, queryClient])

  if (!auth.isReady) return <div className="page-shell"><PageSkeleton label="جارٍ التحقق من الحساب" /></div>

  if (!auth.isAuthenticated) {
    return (
      <div className="page-shell" dir="rtl">
        <section className="card mt-8 text-center">
          <h2 className="text-xl font-extrabold">سجّل الدخول لمتابعة طلبك</h2>
          <p className="mt-2 text-navy/65">طلباتك وعروض أسعارها محفوظة بأمان في حسابك.</p>
          <Link to={`/login?returnTo=${encodeURIComponent(`/orders/${orderId ?? ''}`)}`} className="btn-coral mt-5 inline-flex">تسجيل الدخول</Link>
        </section>
      </div>
    )
  }

  const serviceName = order ? services.data?.find((item) => item.id === order.serviceId)?.nameAr ?? `الخدمة ${order.serviceId}` : ''

  const resumeDraft = () => {
    if (!order) return
    const slug = services.data?.find((item) => item.id === order.serviceId)?.slug
    const bookingService = slug ? serviceIdFromSlug(slug) : undefined
    if (bookingService) navigate(`/book/${bookingService}?draftId=${encodeURIComponent(order.id)}`)
  }

  return (
    <div className="page-shell" dir="rtl">
      <p className="page-crumbs"><Link to="/orders">حسابي / طلباتي</Link> / متابعة الطلب</p>
      <h1 className="page-title">متابعة الطلب</h1>

      {details.isPending && <PageSkeleton label="جارٍ تحميل الطلب" />}
      {details.isError && (
        <div className="card mt-6" role="alert">
          <p className="font-bold text-coral">{orderErrorInfo(details.error, 'details').message}</p>
          <div className="mt-4 flex gap-3">
            <button type="button" className="btn-light" onClick={() => void details.refetch()}>إعادة المحاولة</button>
            <Link to="/orders" className="btn-light">العودة إلى طلباتي</Link>
          </div>
        </div>
      )}

      {order && (
        <>
          <section className="card mt-6 border border-navy/5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-navy/55">رقم الطلب</p>
                <h2 className="mt-1 text-xl font-extrabold">{order.orderNumber}</h2>
                <p className="mt-2 text-base font-bold text-coral">{serviceName}</p>
              </div>
              <span className="rounded-full bg-teal/25 px-4 py-1.5 text-sm font-bold text-navy">{displayedStatus ? ORDER_STATUS_LABELS[displayedStatus] ?? displayedStatus : order.status}</span>
            </div>
            <dl className="mt-4 grid gap-3 rounded-2xl bg-cream/70 p-4 text-sm sm:grid-cols-3">
              <div><dt className="text-navy/55">أُنشئ في</dt><dd className="mt-1 font-bold">{formatDateTime(order.createdAt)}</dd></div>
              <div><dt className="text-navy/55">آخر تحديث</dt><dd className="mt-1 font-bold">{formatDateTime(order.updatedAt)}</dd></div>
              <div><dt className="text-navy/55">رقم النسخة</dt><dd className="mt-1 font-bold">{toArabicDigits(order.version)}</dd></div>
            </dl>
          </section>

          {isDraftDetails(order) ? (
            <section className="card mt-5">
              <h2 className="text-lg font-extrabold">هذا الطلب ما زال مسودة</h2>
              <p className="mt-2 text-navy/65">أكمل بياناتك واطلب عرض السعر من خطوة مراجعة الطلب؛ تظهر الأحداث وعروض الأسعار هنا بعد ذلك.</p>
              <button type="button" className="btn-coral mt-4" disabled={!services.data} onClick={resumeDraft}>متابعة المسودة</button>
            </section>
          ) : (
            <>
              <section className="card mt-5" aria-labelledby="order-stops-title">
                <h2 id="order-stops-title" className="text-lg font-extrabold">تفاصيل الطلب</h2>
                <dl className="mt-3 space-y-2 text-sm">
                  {order.requestDetails.boxQuantity !== null && (
                    <div className="flex justify-between rounded-xl bg-cream px-5 py-2"><dt>عدد الصناديق</dt><dd className="font-bold">{toArabicDigits(order.requestDetails.boxQuantity)}</dd></div>
                  )}
                  {[...order.stops].sort((a, b) => a.sequenceNo - b.sequenceNo).map((stop) => (
                    <div key={`${stop.stopType}-${stop.sequenceNo}`} className="flex flex-wrap justify-between gap-2 rounded-xl bg-cream px-5 py-2">
                      <dt>{STOP_LABELS[stop.stopType] ?? stop.stopType}</dt>
                      <dd className="max-w-[70%] text-end font-bold">
                        {[stop.snapshot.governorateName, stop.snapshot.areaName, stop.snapshot.addressLine].filter(Boolean).join('، ')}
                        {stop.window && <span className="mt-0.5 block text-xs font-normal text-navy/60">{formatDateTime(stop.window.startAt)}</span>}
                      </dd>
                    </div>
                  ))}
                  {order.requestDetails.customerNotes && (
                    <div className="rounded-xl bg-cream px-5 py-2"><dt>ملاحظاتك</dt><dd className="mt-1 font-bold">{order.requestDetails.customerNotes}</dd></div>
                  )}
                </dl>
              </section>

              {order.requestDetails.boxQuantity !== null && order.requestDetails.boxQuantity > 0 && (
                <section className="card mt-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-extrabold">صناديقي</h2>
                    <p className="mt-1 text-sm text-navy/65">إدارة محتويات محلية لا تتصل ببيانات هذا الطلب.</p>
                  </div>
                  <Link to="/boxes" className="btn-light">فتح صناديقي</Link>
                </section>
              )}

              <section className="card mt-5" aria-labelledby="order-timeline-title">
                <h2 id="order-timeline-title" className="text-lg font-extrabold">متابعة الطلب</h2>
                {timeline.isPending && <PageSkeleton label="جارٍ تحميل أحداث الطلب" />}
                {timeline.isError && (
                  <div role="alert" className="mt-3">
                    <p className="font-bold text-coral">{orderErrorInfo(timeline.error, 'timeline').message}</p>
                    <button type="button" className="btn-light mt-3" onClick={() => void timeline.refetch()}>إعادة المحاولة</button>
                  </div>
                )}
                {timeline.isSuccess && timeline.data.length === 0 && <p className="mt-3 text-sm text-navy/60">لا توجد أحداث مسجّلة لهذا الطلب بعد.</p>}
                {timeline.isSuccess && timeline.data.length > 0 && <OrderTimeline events={timeline.data} />}
              </section>

              <section className="mt-5" aria-labelledby="order-quotes-title">
                <h2 id="order-quotes-title" className="text-lg font-extrabold">عروض الأسعار</h2>
                {quotes.isPending && <PageSkeleton label="جارٍ تحميل عروض الأسعار" />}
                {quotes.isError && (
                  <div className="card mt-3" role="alert">
                    <p className="font-bold text-coral">{orderErrorInfo(quotes.error, 'quote-list').message}</p>
                    <button type="button" className="btn-light mt-3" onClick={() => void quotes.refetch()}>إعادة المحاولة</button>
                  </div>
                )}
                {quotes.isSuccess && quotes.data.length === 0 && (
                  <p className="card mt-3 text-sm text-navy/65">{quotesPage > 1 ? 'لا توجد عروض في هذه الصفحة.' : 'لا توجد عروض أسعار لهذا الطلب حتى الآن.'}</p>
                )}
                {quotes.isSuccess && quotes.data.map((quote) => <QuoteCard key={quote.id} quote={quote} />)}
                {quotes.isSuccess && (quotesPage > 1 || quotes.data.length === QUOTES_PAGE_SIZE) && (
                  <div className="mt-5 flex items-center justify-center gap-4">
                    <button type="button" className="btn-light" disabled={quotesPage <= 1 || quotes.isFetching} onClick={() => setQuotesPage((value) => Math.max(1, value - 1))}>السابق</button>
                    <span className="text-sm font-bold">{toArabicDigits(quotesPage)}</span>
                    <button type="button" className="btn-light" disabled={quotes.data.length < QUOTES_PAGE_SIZE || quotes.isFetching} onClick={() => setQuotesPage((value) => value + 1)}>التالي</button>
                  </div>
                )}
                <p className="mt-4 text-xs text-navy/55">إصدار عرض السعر أو رفضه لا يؤكد حجزك ولا يلغي طلبك.</p>
              </section>
            </>
          )}
        </>
      )}
    </div>
  )
}

const STOP_LABELS: Record<string, string> = {
  BOX_DELIVERY: 'عنوان توصيل الصناديق',
  BOX_RETURN_PICKUP: 'عنوان استرجاع الصناديق',
  PICKUP: 'عنوان الانطلاق',
  DROPOFF: 'عنوان الوجهة',
}
