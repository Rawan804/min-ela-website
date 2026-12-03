import type { KeyboardEvent } from 'react'
import type { AccountTab } from '../types/account.types'

export const TAB_LIST: Array<{ id: AccountTab; label: string }> = [
  { id: 'requests', label: 'طلباتي ومواعيدي' },
  { id: 'quotes', label: 'عروض الأسعار' },
  { id: 'invoices', label: 'الفواتير والإيصالات' },
  { id: 'guarantee', label: 'الضمان' },
]
export const tabId = (tab: AccountTab) => `acc-tab-${tab}`
export const panelId = (tab: AccountTab) => `acc-panel-${tab}`

export default function AccountTabs({ active, onChange }: { active: AccountTab; onChange: (tab: AccountTab) => void }) {
  // Tabs are laid out right-to-left, so the left arrow moves to the NEXT tab visually.
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = TAB_LIST[(index + step + TAB_LIST.length) % TAB_LIST.length].id
    onChange(next)
    document.getElementById(tabId(next))?.focus()
  }
  return (
    <div className="acc-tabs" role="tablist" aria-label="أقسام حسابك">
      {TAB_LIST.map((tab, index) => (
        <button key={tab.id} id={tabId(tab.id)} type="button" role="tab" aria-selected={active === tab.id} aria-controls={panelId(tab.id)}
          tabIndex={active === tab.id ? 0 : -1} className={`acc-tab${active === tab.id ? ' is-active' : ''}`}
          onClick={() => onChange(tab.id)} onKeyDown={(e) => onKeyDown(e, index)}>
          {tab.label}
        </button>
      ))}
    </div>
  )
}
