import type { StepId, ServiceId } from '../types/booking.types'
import AddressesStep from './steps/AddressesStep'
import InspectionStep from './steps/InspectionStep'
import PropertyStep from './steps/PropertyStep'
import QuantityStep from './steps/QuantityStep'
import ReviewStep from './steps/ReviewStep'
import ScheduleStep from './steps/ScheduleStep'
import SizeModeStep from './steps/SizeModeStep'
import StorageStep from './steps/StorageStep'

/** Maps a step id to its body. The package step is rendered by the page (full-width cards), not here. */
export default function StepBody({ id, service }: { id: StepId; service: ServiceId }) {
  switch (id) {
    case 'quantity': return <QuantityStep service={service} />
    case 'addresses': return <AddressesStep service={service} kind="boxes" />
    case 'route': return <AddressesStep service={service} kind="route" />
    case 'schedule': return <ScheduleStep service={service} />
    case 'storage': return <StorageStep />
    case 'sizeMode': return <SizeModeStep service={service} />
    case 'property': return <PropertyStep service={service} />
    case 'inspection': return <InspectionStep service={service} />
    case 'review': return <ReviewStep service={service} />
    case 'package': return null
  }
}
