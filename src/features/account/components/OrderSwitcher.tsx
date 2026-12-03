import type { OrderBundle } from '../types/account.types'
import { formatNumber } from '../utils/format'

/** Only rendered when the customer has more than one order. */
export default function OrderSwitcher({ bundles, selectedId, onSelect }: { bundles: OrderBundle[]; selectedId: string; onSelect: (id: string) => void }) {
  return (
    <div className="acc-switcher" role="group" aria-label="اختيار الطلب">
      {bundles.map(({ detail }) => (
        <button key={detail.id} type="button" aria-pressed={detail.id === selectedId} className={`acc-pill${detail.id === selectedId ? ' is-active' : ''}`} onClick={() => onSelect(detail.id)}>
          <span>{detail.service.nameAr} {formatNumber(detail.orderNumber)}</span>
          <small>{detail.displayStatus}</small>
        </button>
      ))}
    </div>
  )
}
