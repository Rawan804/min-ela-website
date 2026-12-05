/** Real backend calls used by the booking flow (Swagger: CUS-023 availability windows, box calculator). */
import { axiosClient } from '../../../shared/services/axiosClient'
import type { CalculatorEstimate, CalculatorInput, Window, WindowQuery } from './booking.api.types'

const V1 = '/v1'

/**
 * GET /v1/availability/windows. Candidate windows only (not a reservation): copy startAt/endAt exactly as returned and
 * save them through the order PATCH `windows`. Never show windows the backend did not return.
 */
export async function getAvailabilityWindows(query: WindowQuery): Promise<Window[]> {
  const response = await axiosClient.get<Window[]>(`${V1}/availability/windows`, {
    params: { serviceId: query.serviceId, areaId: query.areaId, date: query.date, phase: query.phase },
  })
  return response.data
}

/**
 * POST /v1/box-calculator/estimate (box rental and box rental + moving only; 422 BOX_CALCULATOR_NOT_APPLICABLE otherwise).
 * The estimate is a suggestion, not a reservation: the customer's final quantity is saved via PATCH `boxQuantity`.
 */
export async function estimateBoxes(input: CalculatorInput): Promise<CalculatorEstimate> {
  const response = await axiosClient.post<CalculatorEstimate>(`${V1}/box-calculator/estimate`, input)
  return response.data
}
