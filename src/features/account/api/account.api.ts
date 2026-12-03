import type { AccountApi } from '../types/account.types'
import { httpAccountApi } from './account.http'
import { mockAccountApi } from './account.mock'

/** Profile data stays live; unsupported order and document operations use local demo fixtures. */
export const accountApi: AccountApi = {
  ...mockAccountApi,
  fetchMe: () => httpAccountApi.fetchMe(),
}
export const isLocalDemoApi = true

/** Local demo availability only; the current backend has no availability endpoint. */
export { getAvailabilityWindows } from '../../booking/api/booking.api'
