import type { AccountApi } from '../types/account.types'
import { httpAccountApi } from './account.http'
import { mockAccountApi } from './account.mock'

/** Profile data stays live; unsupported order and document operations use local demo fixtures. */
export const accountApi: AccountApi = {
  ...mockAccountApi,
  fetchMe: () => httpAccountApi.fetchMe(),
}
export const isLocalDemoApi = true

/**
 * Local demo availability for the `?demo=orders` view only. The real endpoint (GET /v1/availability/windows) has no
 * inspection phase, so this fixture never reaches the backend and is not used by the real booking flow.
 */
export async function getDemoInspectionWindows(query: { date: string }): Promise<Array<{ startAt: string; endAt: string }>> {
  await new Promise((resolve) => setTimeout(resolve, 450))
  return [['10:00', '12:00'], ['12:00', '14:00'], ['16:00', '18:00']].map(([from, to]) => ({ startAt: `${query.date}T${from}:00+03:00`, endAt: `${query.date}T${to}:00+03:00` }))
}
