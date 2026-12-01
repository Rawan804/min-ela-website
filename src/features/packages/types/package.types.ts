/** CUS-003 PackagePublic. TODO(API): final field list is not frozen; fields below are what the Figma card needs. */
export interface PackagePublic {
  id: string
  serviceId: number
  audienceLabel: string
  name: string
  propertySummary: string
  rentalSummary: string
  includes: string[]
  paidAddOns: string[]
  inspectionPolicy: 'OPTIONAL' | 'REQUIRED'
}
