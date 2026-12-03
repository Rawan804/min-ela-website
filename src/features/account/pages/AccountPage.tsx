import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import AccountHeader from '../components/AccountHeader'
import AccountStats from '../components/AccountStats'
import AccountTabs, { panelId, tabId } from '../components/AccountTabs'
import GuaranteeTab from '../components/GuaranteeTab'
import InvoicesTab from '../components/InvoicesTab'
import OrderSwitcher from '../components/OrderSwitcher'
import QuotesTab from '../components/QuotesTab'
import RequestsTab from '../components/RequestsTab'
import { AccountSkeleton, EmptyState, ErrorState } from '../components/StateViews'
import { FeedbackProvider } from '../hooks/useFeedback'
import { useAccountData } from '../hooks/useAccountData'
import type { AccountTab } from '../types/account.types'
import '../styles/account.css'
import CustomerAccountPage from './CustomerAccountPage'

const TABS: AccountTab[] = ['requests', 'quotes', 'invoices', 'guarantee']
const parseTab = (value: string | null): AccountTab => (TABS.includes(value as AccountTab) ? (value as AccountTab) : 'requests')

function AccountContent() {
  const { me, bundles, stats, isLoading, error, isEmpty, refetch, defaultOrderId } = useAccountData()
  const [params, setParams] = useSearchParams()
  const tab = parseTab(params.get('tab'))
  const requested = params.get('order')
  const selectedId = bundles.some((b) => b.detail.id === requested) ? (requested as string) : defaultOrderId
  const selected = bundles.find((b) => b.detail.id === selectedId)

  // Tab and order live in the URL: shareable, and survive refresh / back navigation.
  const update = (next: { tab?: AccountTab; order?: string }) => setParams((prev) => {
    const p = new URLSearchParams(prev)
    if (next.tab) p.set('tab', next.tab)
    if (next.order) p.set('order', next.order)
    return p
  }, { replace: true })

  useEffect(() => { document.title = 'حسابي | من إلى' }, [])

  return (
    <div className="acc-shell">
      <div role="note" className="card mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">لوحة الطلبات والعروض التالية تستخدم بيانات تجريبية محلية، ولا تمثل سجلات Backend.</p>
        <Link to="/account" className="btn-light">العودة إلى الحساب الحقيقي</Link>
      </div>
      <AccountHeader firstName={me?.firstName} />
      {error ? <ErrorState error={error} onRetry={refetch} />
        : isLoading ? <AccountSkeleton />
        : (
          <>
            <AccountStats stats={stats} onOpen={(next) => update({ tab: next })} />
            <AccountTabs active={tab} onChange={(next) => update({ tab: next })} />
            {isEmpty || !selected ? (
              <EmptyState title="لا توجد طلبات في حسابك بعد" message="ابدأ بحجز خدمتك الأولى، وستظهر طلباتك وعروضك ومستنداتك هنا." action={{ to: '/book', label: 'اطلب الآن' }} />
            ) : (
              <>
                {bundles.length > 1 && (tab === 'requests' || tab === 'quotes') && <OrderSwitcher bundles={bundles} selectedId={selected.detail.id} onSelect={(id) => update({ order: id })} />}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={`${tab}-${tab === 'requests' || tab === 'quotes' ? selected.detail.id : 'all'}`} id={panelId(tab)} role="tabpanel" aria-labelledby={tabId(tab)} className="acc-panel"
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                    {tab === 'requests' && <RequestsTab order={selected.detail} />}
                    {tab === 'quotes' && <QuotesTab bundle={selected} />}
                    {tab === 'invoices' && <InvoicesTab bundles={bundles} />}
                    {tab === 'guarantee' && <GuaranteeTab bundles={bundles} />}
                  </motion.div>
                </AnimatePresence>
              </>
            )}
          </>
        )}
    </div>
  )
}

export default function AccountPage() {
  const [params] = useSearchParams()
  const showDemoOrders = params.get('demo') === 'orders'
  return (
    <div className="acc" dir="rtl">
      {showDemoOrders
        ? <FeedbackProvider><AccountContent /></FeedbackProvider>
        : <CustomerAccountPage />}
    </div>
  )
}
