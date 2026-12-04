export type OrderStatus =
  | 'DRAFT'
  | 'AWAITING_INSPECTION'
  | 'AWAITING_APPROVAL'
  | 'CONFIRMED'
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'RETURN_INSPECTION'
  | 'COMPLETED'
  | 'CLOSED'
  | 'CANCELLED'

export interface OrderSummary {
  id: string
  orderNumber: string
  serviceId: number
  packageId: number | null
  status: OrderStatus
  version: number
  createdAt: string
  updatedAt: string
}

export interface PaginatedOrders {
  items: OrderSummary[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface StartDraftResponse {
  created: boolean
  order: OrderSummary
}

export interface OrderWindow {
  startAt: string
  endAt: string
}

export interface DraftWindows {
  boxDelivery?: OrderWindow | null
  moving?: OrderWindow | null
  boxReturn?: OrderWindow | null
}

export interface DraftContact {
  contactName?: string | null
  contactPhone?: string | null
}

export interface DraftContacts {
  boxDelivery?: DraftContact
  pickup?: DraftContact
  dropoff?: DraftContact
  boxReturnPickup?: DraftContact
}

export interface DraftAddressSnapshot {
  label: string
  addressLine: string
  areaId: string
  areaName?: string
  governorateName?: string
  building: string | null
  floorNo: number
  elevatorType: 'NONE' | 'PASSENGER' | 'FREIGHT'
  propertyType: 'APARTMENT' | 'HOUSE' | 'VILLA' | 'OFFICE' | 'WAREHOUSE' | 'SHOP' | 'OTHER'
  latitude: number
  longitude: number
  accessNotes: string | null
}

export interface DraftAddressSelection {
  addressId: string | null
  snapshot: DraftAddressSnapshot
}

export interface DraftAddressSelections {
  origin?: DraftAddressSelection
  destination?: DraftAddressSelection
  boxDelivery?: DraftAddressSelection
  boxReturn?: DraftAddressSelection
}

export interface DraftStop {
  addressId: string | null
  snapshot: DraftAddressSnapshot
  stopType: 'BOX_DELIVERY' | 'BOX_RETURN_PICKUP' | 'PICKUP' | 'DROPOFF'
  sequenceNo: number
  applicable: boolean
  window: OrderWindow | null
  contactName: string | null
  contactPhone: string | null
}

export interface DraftStorage {
  requested: boolean
  storageStartDate: string | null
  storageEndDate: string | null
  storageDays: number | null
}

export interface DraftReadinessIssue {
  code: string
  field: string
  message: string
}

export interface DraftRequirements {
  missingFields: string[]
  issues: DraftReadinessIssue[]
  validation: {
    localChecksPassed: boolean
    blockingSections: string[]
    issues: Array<{
      code: string
      field: string
      message: string
      severity: 'BLOCKING' | 'WARNING' | 'INFO'
      category: 'INPUT' | 'CONFLICT' | 'NOTICE' | 'UNCLASSIFIED'
      section: 'SERVICE' | 'ADDRESSES' | 'DETAILS' | 'WINDOWS' | 'CONTACTS' | 'EXTRAS' | 'OTHER'
    }>
    pendingChecks: string[]
  }
}

export interface DraftDetails extends OrderSummary {
  customerNotes: string | null
  addresses: DraftAddressSelections
  stops: DraftStop[]
  windows: DraftWindows
  contacts: DraftContacts
  boxQuantity: number | null
  propertyDetails: { areaM2: number | null; roomsCount: number | null } | null
  tripCount: number | null
  inspectionRequested: boolean | null
  extraComponentCodes: string[]
  temporaryStorage: DraftStorage
  requirements: DraftRequirements
}

export interface DraftAddressesUpdate {
  originAddressId?: string
  destinationAddressId?: string
  boxDeliveryAddressId?: string
  boxReturnAddressId?: string
}

export interface DraftPropertyDetailsUpdate {
  areaM2?: number | null
  roomsCount?: number | null
}

export interface DraftStorageUpdate {
  requested: boolean
  storageStartDate?: string | null
  storageEndDate?: string | null
}

export interface UpdateDraftInput {
  expectedVersion: number
  packageId?: number | null
  customerNotes?: string | null
  addresses?: DraftAddressesUpdate
  windows?: DraftWindows
  contacts?: DraftContacts
  propertyDetails?: DraftPropertyDetailsUpdate
  boxQuantity?: number
  inspectionRequested?: boolean
  extraComponentCodes?: string[]
  temporaryStorage?: DraftStorageUpdate
}

export interface UpdateDraftResponse {
  changed: boolean
  order: OrderSummary
  requirements: DraftRequirements
  temporaryStorage: DraftStorage
}

export interface OrdersQuery {
  page: number
  limit: number
  status?: OrderStatus
  serviceId?: number
}

/** Retained for the unused local-only fixtures and old box-contents components. */
export interface Order {
  id: string
  status: string
  service: string
  from: string
  to: string
  date: string
  stage?: number
  currentStage?: number
}

export interface BoxItem { id: number; name: string }
export type OrderTab = 'all' | 'drafts'
