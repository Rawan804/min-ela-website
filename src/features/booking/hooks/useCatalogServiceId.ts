import { useServices } from '../../catalog/hooks/useCatalog'
import { SERVICE_SLUGS } from '../constants'
import type { ServiceId } from '../types/booking.types'

/** Real backend id (GET /v1/services) of the service the customer picked; undefined until the catalog has loaded. */
export function useCatalogServiceId(service: ServiceId): number | undefined {
  return useServices().data?.find((item) => item.slug === SERVICE_SLUGS[service])?.id
}
