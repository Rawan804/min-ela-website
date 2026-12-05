import type { DraftSession } from '../../orders/hooks/useOrderDraftSession'
import type { StepId, ServiceId } from '../types/booking.types'
import AddressesStep from './steps/AddressesStep'
import PackingStep from './steps/PackingStep'
import PropertyStep from './steps/PropertyStep'
import QuantityStep from './steps/QuantityStep'
import ReviewStep from './steps/ReviewStep'
import ScheduleStep from './steps/ScheduleStep'
import SizeModeStep from './steps/SizeModeStep'
import StorageStep from './steps/StorageStep'

/** Maps a step id to its body. The package step is rendered by the page (full-width cards), not here. */
export default function StepBody({ id, service, draft, packingAvailable = true }: { id: StepId; service: ServiceId; draft?: DraftSession; packingAvailable?: boolean }) {
  switch (id) {
    case 'quantity': return <QuantityStep service={service} />
    case 'addresses': return <AddressesStep service={service} kind="boxes" />
    case 'route': return <AddressesStep service={service} kind="route" />
    case 'schedule': return <ScheduleStep service={service} />
    case 'packing': return <PackingStep packingAvailable={packingAvailable} />
    case 'storage': return <StorageStep />
    case 'sizeMode': return <SizeModeStep />
    case 'property': return <PropertyStep />
    case 'review': return <ReviewStep service={service} draft={draft} />
    case 'package': return null
  }
}
