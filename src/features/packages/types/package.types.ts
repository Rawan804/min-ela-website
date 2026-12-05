/** Card view-model built from the backend PackagePublic DTO. It contains no client-authored price or add-on data. */
export interface PackagePublic {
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
