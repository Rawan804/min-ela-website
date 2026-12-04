import { useBookingStore } from '../../../../app/store/useBookingStore'
import type { ServiceId } from '../../types/booking.types'
import AddressCard from '../AddressCard'
import { SlotDateField, SlotTimeField } from '../SlotFields'

interface Props { service: ServiceId; kind: 'boxes' | 'route' }

const TITLES = {
  boxes: ['عنوان استلام الصناديق', 'عنوان إرجاع الصناديق'],
  routeMove: ['عنوان استلام الأثاث', 'عنوان الوجهة'],
  routeFull: ['عنوان الانطلاق', 'عنوان الوجهة'],
} as const

/** Two address panels (existing MapPicker underneath). `route` also serves boxes-move/furniture/full. */
export default function AddressesStep({ service, kind }: Props) {
  const { boxAddresses, route, moveSlot, sizeMode } = useBookingStore((s) => s.data)
  const update = useBookingStore((s) => s.update)
  if (kind === 'boxes') {
    const [t1, t2] = TITLES.boxes
    return (
      <div className="bk-grid-2">
        <AddressCard id="box-delivery" title={t1} value={boxAddresses.delivery} onChange={(delivery) => update({ boxAddresses: { ...boxAddresses, delivery } })} />
        <AddressCard id="box-return" title={t2} value={boxAddresses.return} onChange={(ret) => update({ boxAddresses: { ...boxAddresses, return: ret } })} />
      </div>
    )
  }
  const [t1, t2] = service === 'furniture' ? TITLES.routeMove : TITLES.routeFull
  return (
    <div className="bk-stack bk-stack--lg">
      <div className="bk-grid-2">
        <AddressCard id="route-origin" title={t1} value={route.origin} onChange={(origin) => update({ route: { ...route, origin } })} />
        <AddressCard id="route-destination" title={t2} value={route.destination} onChange={(destination) => update({ route: { ...route, destination } })} />
      </div>
      {(service === 'boxes-move' || (service === 'furniture' && sizeMode === 'known')) && (
        <div className="bk-grid-2">
          <SlotDateField label="موعد النقل المفضل" slot={moveSlot} onChange={(s) => update({ moveSlot: s })} />
          <SlotTimeField label="وقت النقل" slot={moveSlot} service={service} phase="MOVE" onChange={(s) => update({ moveSlot: s })} />
        </div>
      )}
    </div>
  )
}
