import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageSkeleton } from '../../../shared/components/LoadingSkeletons'
import { useAuth } from '../../auth/hooks/useAuth'
import { toArabicDigits } from '../../booking/utils/bookingSchedule'
import QuoteBreakdown from '../components/QuoteBreakdown'
import RejectQuoteDialog from '../components/RejectQuoteDialog'
import { useOrderDetails } from '../hooks/useOrderDetails'
import { useAcceptQuote, useOrderQuote, useRejectQuote } from '../hooks/useOrderQuotes'
import { orderErrorInfo } from '../utils/orderErrors'
import { formatDateTime } from '../utils/orderLabels'
import { formatQuoteMoney, isQuoteExpired, quoteStatusLabel } from '../utils/quoteFormat'

/** تفاصيل عرض سعر واحد، مع رفضه عند السماح به من الباك (`allowedActions` تحتوي REJECT). */
export default function QuoteDetailsPage() {
  const { orderId, quoteId } = useParams()
  const auth = useAuth()
  const signedIn = auth.isReady && auth.isAuthenticated
  const quoteQuery = useOrderQuote(orderId, quoteId, signedIn)
  // نسخة الطلب الحالية مطلوبة لإرسال الرفض (expectedVersion).
  const orderQuery = useOrderDetails(orderId, signedIn)
  const reject = useRejectQuote()
  const accept = useAcceptQuote()
  const [consent, setConsent] = useState(false)
  const [acceptError, setAcceptError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [rejectError, setRejectError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  if (!auth.isReady) return <div className="page-shell"><PageSkeleton label="جارٍ التحقق من الحساب" /></div>
  if (!auth.isAuthenticated) {
    return (
      <div className="page-shell" dir="rtl">
        <section className="card mt-8 text-center">
          <h2 className="text-xl font-extrabold">سجّل الدخول لعرض عرض السعر</h2>
          <Link to={`/login?returnTo=${encodeURIComponent(`/orders/${orderId ?? ''}/quotes/${quoteId ?? ''}`)}`} className="btn-coral mt-5 inline-flex">تسجيل الدخول</Link>
        </section>
      </div>
    )
  }

  const quote = quoteQuery.data
  const orderVersion = orderQuery.data?.version
  const expired = quote ? quote.status === 'ACTIVE' && isQuoteExpired(quote.expiresAt) : false
  // الرفض لا يظهر إلا إذا نشره الباك. نعطّله أيضاً عندما نعرف أن إرساله سيفشل (عرض منتهٍ، أو نسخة الطلب لم تعد نسخة العرض).
  const rejectAdvertised = quote?.allowedActions.includes('REJECT') ?? false
  const versionMismatch = quote !== undefined && orderVersion !== undefined && quote.baseOrderVersion !== orderVersion
  const versionLoading = orderQuery.isPending || orderQuery.isFetching
  const canReject = rejectAdvertised && !expired && !versionMismatch && orderVersion !== undefined && !versionLoading

  const acceptAdvertised = quote?.allowedActions.includes('ACCEPT') ?? false
  const canAccept = acceptAdvertised && !expired && !versionMismatch && orderVersion !== undefined && !versionLoading && consent

  const confirmAccept = () => {
    if (!quote || orderVersion === undefined || !orderId) return
    setAcceptError(null)
    // expectedVersion من أحدث GET order، وrequestHash من العرض نفسه كما أرجعه الباك.
    accept.mutate({ orderId, quoteId: quote.id, expectedVersion: orderVersion, requestHash: quote.requestHash }, {
      onSuccess: (confirmation) => setNotice(`تم تأكيد طلبك رقم ${confirmation.orderNumber}.`),
      onError: (error) => setAcceptError(orderErrorInfo(error, 'quote-accept').message),
    })
  }

  const confirmReject = (reason?: string) => {
    if (!quote || orderVersion === undefined || !orderId) return
    setRejectError(null)
    reject.mutate({ orderId, quoteId: quote.id, expectedVersion: orderVersion, reason }, {
      onSuccess: () => {
        setDialogOpen(false)
        setNotice('تم رفض عرض السعر. طلبك ما زال قائماً ولم يُؤكَّد أي حجز.')
      },
      onError: (error) => setRejectError(orderErrorInfo(error, 'quote-reject').message),
    })
  }

  return (
    <div className="page-shell" dir="rtl">
      <p className="page-crumbs"><Link to="/orders">حسابي / طلباتي</Link> / <Link to={`/orders/${encodeURIComponent(orderId ?? '')}`}>متابعة الطلب</Link> / عرض السعر</p>
      <h1 className="page-title">عرض السعر</h1>

      {quoteQuery.isPending && <PageSkeleton label="جارٍ تحميل عرض السعر" />}
      {quoteQuery.isError && (
        <div className="card mt-6" role="alert">
          <p className="font-bold text-coral">{orderErrorInfo(quoteQuery.error, 'quote-details').message}</p>
          <div className="mt-4 flex gap-3">
            <button type="button" className="btn-light" onClick={() => void quoteQuery.refetch()}>إعادة المحاولة</button>
            <Link to={`/orders/${encodeURIComponent(orderId ?? '')}`} className="btn-light">العودة إلى الطلب</Link>
          </div>
        </div>
      )}

      {notice && <p role="status" className="card mt-5">{notice}</p>}

      {quote && (
        <section className="card mt-6 border border-navy/5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-navy/55">عرض السعر رقم {toArabicDigits(quote.quoteNo)}</p>
              <p className="mt-1 text-2xl font-extrabold">{formatQuoteMoney(quote.grandTotal, quote.currencyCode)}</p>
            </div>
            <span className={`rounded-full px-4 py-1.5 text-sm font-bold ${quote.status === 'ACTIVE' && !expired ? 'bg-teal/25 text-navy' : 'bg-sand text-navy'}`}>
              {expired ? 'انتهت صلاحيته' : quoteStatusLabel(quote.status)}
            </span>
          </div>
          <p className="mt-3 text-sm text-navy/60">{quote.status === 'ACTIVE' && !expired ? 'صالح حتى' : 'تاريخ الصلاحية'}: {formatDateTime(quote.expiresAt)}</p>

          <QuoteBreakdown quote={quote} />

          {quote.status === 'REJECTED' && <p className="mt-4 text-sm text-navy/65">تم رفض هذا العرض. رفض العرض لا يلغي الطلب.</p>}
          {expired && <p role="status" className="mt-4 text-sm text-coral">انتهت صلاحية هذا العرض، ولا يمكن اتخاذ إجراء عليه.</p>}
          {versionMismatch && quote.status === 'ACTIVE' && !expired && <p role="status" className="mt-4 text-sm text-coral">تغيّر الطلب منذ إصدار هذا العرض، لذلك لا يمكن رفضه من هذه الصفحة.</p>}

          {rejectAdvertised && (
            <div className="mt-5">
              <button type="button" className="btn-light text-coral" disabled={!canReject || reject.isPending} onClick={() => { setRejectError(null); setDialogOpen(true) }}>
                رفض العرض
              </button>
              {orderQuery.isError && <p role="alert" className="mt-2 text-sm text-coral">تعذّر قراءة نسخة الطلب الحالية. <button type="button" className="underline" onClick={() => void orderQuery.refetch()}>إعادة المحاولة</button></p>}
            </div>
          )}
          {quote.status === 'ACCEPTED' && <p className="mt-4 text-sm text-navy/65">تم قبول هذا العرض وتأكيد الطلب.</p>}
          {acceptAdvertised && !expired && (
            <div className="mt-5">
              <label className="flex items-start gap-2 text-sm text-navy/75">
                <input type="checkbox" className="mt-1" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
                <span>أوافق على تفاصيل عرض السعر وشروطه، وأرغب بتأكيد الطلب.</span>
              </label>
              <button type="button" className="btn-coral mt-3" disabled={!canAccept || accept.isPending} onClick={confirmAccept}>
                {accept.isPending ? 'جارٍ تأكيد الطلب…' : 'قبول العرض وتأكيد الطلب'}
              </button>
              {acceptError && <p role="alert" className="mt-2 text-sm text-coral">{acceptError}</p>}
            </div>
          )}
          <p className="mt-4 text-xs text-navy/55">العرض لا يعني تأكيد الحجز قبل قبوله بنجاح من الخادم.</p>
        </section>
      )}

      <RejectQuoteDialog open={dialogOpen} busy={reject.isPending} error={rejectError} onConfirm={confirmReject} onClose={() => setDialogOpen(false)} />
    </div>
  )
}
