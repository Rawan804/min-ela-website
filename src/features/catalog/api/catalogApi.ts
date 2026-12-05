import { axiosClient } from '../../../shared/services/axiosClient'

const V1 = '/v1'

export interface ServicePublic {
  id: number
  slug: string
  nameAr: string
  nameEn: string
  description: string
  imageUrl?: string
}

export interface ServiceComponentPublic {
  id: number
  code: string
  nameAr: string
  nameEn: string
  description: string
}

export const isTemporaryStorageComponent = (code: string) => code.trim().toUpperCase() === 'TEMPORARY_STORAGE'
export const isBoxRentalServiceCode = (code: string) => code.trim().toUpperCase() === 'BOX_RENTAL'

export interface ServicePublicDetail extends ServicePublic {
  supportedComponents: ServiceComponentPublic[]
}

export interface PackagePublicDto {
  id: number
  serviceId: number
  code: string
  nameAr: string
  nameEn: string
  description: string
  propertyCategory: 'HOME' | 'OFFICE' | null
  minAreaM2: string | null
  maxAreaM2: string | null
  minRooms: number | null
  maxRooms: number | null
  inspectionRequired: boolean
  includedBoxes: number
  includedTrips: number
  includedRentalDays: number
  includesPacking: boolean
  includesDisassembly: boolean
  includesAssembly: boolean
  includesArrangement: boolean
  imageUrl?: string
}

type PackageComponentFlag = 'includesPacking' | 'includesDisassembly' | 'includesAssembly' | 'includesArrangement'

const PACKAGE_COMPONENT_FLAGS: Record<string, PackageComponentFlag> = {
  PACKING: 'includesPacking',
  DISASSEMBLY: 'includesDisassembly',
  ASSEMBLY: 'includesAssembly',
  ARRANGEMENT: 'includesArrangement',
}

export const isPackageConfigurableComponent = (code: string) =>
  Object.prototype.hasOwnProperty.call(PACKAGE_COMPONENT_FLAGS, code.trim().toUpperCase())

export function getPackageExtraComponents(components: ServiceComponentPublic[], packageData: PackagePublicDto) {
  return components.filter((component) => {
    const code = component.code.trim().toUpperCase()
    const packageFlag = PACKAGE_COMPONENT_FLAGS[code]
    return packageFlag !== undefined
      && !packageData[packageFlag]
      && !isTemporaryStorageComponent(code)
      && !isBoxRentalServiceCode(code)
  })
}

export interface PackageCardData {
  id: string
  serviceId: number
  audienceLabel: string
  name: string
  propertySummary: string
  rentalSummary: string
  includes: string[]
  paidAddOns: string[]
  optionalExtraComponentCodes?: string[]
  inspectionPolicy: 'OPTIONAL' | 'REQUIRED'
  description: string
}

export interface Governorate { id: number; name: string; code: string }
export interface Area { id: string; name: string; isCovered: boolean }
export interface ResolvedLocation {
  areaId: string
  areaName: string
  governorateId: number
  governorateName: string
  isCovered: boolean
}

export interface AddressView {
  id: string
  label: string
  addressLine: string
  building: string | null
  floorNo: number
  elevatorType: 'NONE' | 'PASSENGER' | 'FREIGHT'
  propertyType: 'APARTMENT' | 'HOUSE' | 'VILLA' | 'OFFICE' | 'WAREHOUSE' | 'SHOP' | 'OTHER'
  latitude: number
  longitude: number
  accessNotes: string | null
  areaId: string
  areaName: string
  governorateId: number
  governorateName: string
  isCovered: boolean
  createdAt: string
  updatedAt: string
}

export type AddressInput = Omit<AddressView, 'id' | 'areaName' | 'governorateId' | 'governorateName' | 'isCovered' | 'createdAt' | 'updatedAt'>
export type AddressPatch = Partial<AddressInput>

const componentText = (pkg: PackagePublicDto) => [
  pkg.includedBoxes > 0 ? `${pkg.includedBoxes} صندوق قابل لإعادة الاستخدام` : null,
  pkg.includedTrips > 0 ? `${pkg.includedTrips} نقلة` : null,
  pkg.includedRentalDays > 0 ? `${pkg.includedRentalDays} أيام تأجير` : null,
  pkg.includesPacking ? 'التعبئة والتغليف' : null,
  pkg.includesDisassembly ? 'فك الأثاث' : null,
  pkg.includesAssembly ? 'تركيب الأثاث' : null,
  pkg.includesArrangement ? 'ترتيب الأثاث' : null,
].filter((value): value is string => value !== null)

const roomSummary = (pkg: PackagePublicDto) => {
  if (pkg.minRooms !== null && pkg.maxRooms !== null) return `${pkg.minRooms}–${pkg.maxRooms} غرف`
  if (pkg.minRooms !== null) return `${pkg.minRooms} غرف فأكثر`
  if (pkg.maxRooms !== null) return `حتى ${pkg.maxRooms} غرف`
  return pkg.propertyCategory === 'OFFICE' ? 'للشركات' : pkg.propertyCategory === 'HOME' ? 'للمنازل' : ''
}

function toPackageCard(pkg: PackagePublicDto): PackageCardData {
  return {
    id: String(pkg.id),
    serviceId: pkg.serviceId,
    audienceLabel: pkg.propertyCategory === 'OFFICE' ? 'للشركات' : pkg.propertyCategory === 'HOME' ? 'للمنازل' : '',
    name: pkg.nameAr,
    propertySummary: roomSummary(pkg),
    rentalSummary: pkg.includedRentalDays > 0 ? `${pkg.includedRentalDays} أيام تأجير صناديق` : pkg.description,
    includes: componentText(pkg),
    paidAddOns: [],
    optionalExtraComponentCodes: Object.entries(PACKAGE_COMPONENT_FLAGS)
      .filter(([, flag]) => !pkg[flag])
      .map(([code]) => code),
    inspectionPolicy: pkg.inspectionRequired ? 'REQUIRED' : 'OPTIONAL',
    description: pkg.description,
  }
}

async function get<T>(path: string) {
  const response = await axiosClient.get<T>(`${V1}${path}`)
  return response.data
}

export const getServices = () => get<ServicePublic[]>('/services')
export const getService = (serviceId: number) => get<ServicePublicDetail>(`/services/${serviceId}`)
export const getServicePackages = async (serviceId: number) =>
  (await get<PackagePublicDto[]>(`/services/${serviceId}/packages`)).map(toPackageCard)
export const getPackage = (packageId: number) => get<PackagePublicDto>(`/packages/${packageId}`)
export const getGovernorates = () => get<Governorate[]>('/governorates')
export const getAreas = (governorateId: number) => get<Area[]>(`/governorates/${governorateId}/areas`)
export async function resolveLocation(latitude: number, longitude: number) {
  const response = await axiosClient.post<ResolvedLocation>(`${V1}/locations/resolve`, {
    latitude: Number(latitude.toFixed(6)),
    longitude: Number(longitude.toFixed(6)),
  })
  return response.data
}
export const getAddresses = () => get<AddressView[]>('/addresses')
export async function createAddress(input: AddressInput) {
  const response = await axiosClient.post<AddressView>(`${V1}/addresses`, input)
  return response.data
}
export async function updateAddress(id: string, input: AddressPatch) {
  const response = await axiosClient.patch<AddressView>(`${V1}/addresses/${id}`, input)
  return response.data
}
export const deleteAddress = async (id: string) => {
  await axiosClient.delete(`${V1}/addresses/${id}`)
}

export interface CustomerProfile {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  role: { id: number; code: string; name: string }
  status: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED'
}

export const getCustomerProfile = () => get<CustomerProfile>('/me')
export async function updateCustomerProfile(input: { firstName?: string; lastName?: string }) {
  const response = await axiosClient.patch<CustomerProfile>(`${V1}/me`, input)
  return response.data
}
export async function syncCustomerContacts(operationId?: string, code?: string, idempotencyKey?: string) {
  const response = await axiosClient.post<{ status: 'unchanged' | 'updated' }>(
    `${V1}/me/contacts/sync`,
    operationId && code ? { operationId, code } : {},
    idempotencyKey ? { headers: { 'Idempotency-Key': idempotencyKey } } : undefined,
  )
  return response.data
}

export interface PhoneOtpStart {
  operationId: string
  status: 'sent' | 'already_verified'
  expiresAt?: string
  resendAfterSeconds?: number
}
export const sendCustomerEmailOtp = async (operationId?: string) =>
  (await axiosClient.post<PhoneOtpStart>(`${V1}/me/contacts/email/send-otp`, operationId ? { operationId } : {})).data
export const sendCurrentPhoneOtp = async (newPhone: string, operationId?: string) =>
  (await axiosClient.post<PhoneOtpStart>(`${V1}/me/phone/current/send-otp`, {
    newPhone,
    ...(operationId ? { operationId } : {}),
  })).data
export const verifyCurrentPhoneOtp = async (operationId: string, code: string) =>
  (await axiosClient.post<{ status: 'verified' }>(`${V1}/me/phone/current/verify-otp`, { operationId, code })).data
export const sendNewPhoneOtp = async (operationId: string) =>
  (await axiosClient.post<PhoneOtpStart>(`${V1}/me/phone/send-otp`, { operationId })).data
export const verifyNewPhoneOtp = async (operationId: string, code: string) =>
  (await axiosClient.post<{ status: 'verified' }>(`${V1}/me/phone/verify-otp`, { operationId, code })).data
export const changeCustomerPhone = async (operationId: string, idempotencyKey: string) =>
  (await axiosClient.post<{ status: 'updated' }>(`${V1}/me/phone/change`, { operationId }, {
    headers: { 'Idempotency-Key': idempotencyKey },
  })).data
