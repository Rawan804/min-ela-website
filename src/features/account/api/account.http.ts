/** Methods absent from the current backend fail explicitly instead of calling proposed future routes. */
import { axiosClient } from '../../../shared/services/axiosClient'
import type { AccountApi } from '../types/account.types'
import { ApiError, toApiError } from './apiError'

const V1 = '/v1'
const notAvailable = () => Promise.reject(new ApiError('NOT_SUPPORTED_BY_BACKEND', 'واجهة Backend الحالية لا تدعم بيانات الطلبات بعد.', 501))

export const httpAccountApi: AccountApi = {
  async fetchMe() {
    try { return (await axiosClient.get(`${V1}/me`)).data } catch (error) { throw toApiError(error) }
  },
  fetchOrders: notAvailable,
  fetchOrderDetail: notAvailable,
  fetchOrderQuotes: notAvailable,
  fetchInvoices: notAvailable,
  fetchReceipts: notAvailable,
  fetchDeposit: notAvailable,
  acceptQuote: notAvailable,
  rejectQuote: notAvailable,
  cancelOrder: notAvailable,
  rescheduleAppointment: notAvailable,
}
