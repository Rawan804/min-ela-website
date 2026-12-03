import { axiosClient } from '../../../shared/services/axiosClient'
import type { CustomerProfile } from '../../catalog/api/catalogApi'

const V1 = '/v1'

export type RegistrationStatus =
  | 'EMAIL_VERIFICATION_REQUIRED'
  | 'PHONE_VERIFICATION_REQUIRED'
  | 'READY_TO_PROVISION'
  | 'COMPLETED'

export interface RegistrationStatusView { status: RegistrationStatus }
export interface OtpSendView {
  status: 'sent' | 'already_verified'
  expiresAt?: string
  resendAfterSeconds?: number
}
export interface ProvisionCustomerInput { firstName: string; lastName: string; phone: string }

export async function getRegistrationStatus(phone?: string) {
  const response = await axiosClient.post<RegistrationStatusView>(`${V1}/auth/registration-status`, phone ? { phone } : {})
  return response.data
}

export async function sendRegistrationOtp(phone: string) {
  const response = await axiosClient.post<OtpSendView>(`${V1}/auth/phone/send-otp`, { phone })
  return response.data
}

export async function verifyRegistrationOtp(phone: string, code: string) {
  const response = await axiosClient.post<{ status: 'verified' }>(`${V1}/auth/phone/verify-otp`, { phone, code })
  return response.data
}

export async function provisionCustomer(input: ProvisionCustomerInput, idempotencyKey: string) {
  const response = await axiosClient.post<CustomerProfile>(`${V1}/auth/provision`, input, {
    headers: { 'Idempotency-Key': idempotencyKey },
  })
  return response.data
}
