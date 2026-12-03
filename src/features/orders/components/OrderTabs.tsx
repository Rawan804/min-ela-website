import { ORDER_TABS } from '../constants'
import type { OrderTab } from '../types/order.types'
interface Props { active: OrderTab; onChange: (tab: OrderTab) => void }
export default function OrderTabs({ active, onChange }: Props) {
  return <div className="page-block flex flex-wrap gap-3">{ORDER_TABS.map(t => <button key={t.id} onClick={() => onChange(t.id)} className={`rounded-xl px-6 py-2.5 font-bold ${active === t.id ? 'bg-coral text-white' : ''}`}>{t.label}</button>)}</div>
}
