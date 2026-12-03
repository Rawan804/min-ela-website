import type { AccountTab } from '../types/account.types'
import type { StatCardData } from '../utils/orders'

export default function AccountStats({ stats, onOpen }: { stats: StatCardData[]; onOpen: (tab: AccountTab) => void }) {
  return (
    <section className="acc-stats" aria-label="ملخص حسابك">
      {stats.map((s) => (
        <button key={s.id} type="button" className="acc-stat" onClick={() => onOpen(s.tab)}>
          <span className="acc-stat__label">{s.label}</span>
          <span className="acc-stat__value">{s.value}</span>
          <span className="acc-stat__caption">{s.caption}</span>
        </button>
      ))}
    </section>
  )
}
