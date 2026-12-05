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

export interface BoxCalculatorDraftInput { propertyType: 'HOME' | 'OFFICE'; roomsCount: number; density: 'low' | 'medium' | 'high' }

/** POST /v1/orders/{orderId}/assessment-request (AssessmentRequestDto). preferredWindow اختياري. */
export interface AssessmentRequestInput { expectedVersion: number; preferredWindow?: { startAt: string; endAt: string } }

export interface UpdateDraftInput {
  expectedVersion: number
  packageId?: number | null
  customerNotes?: string | null
  addresses?: DraftAddressesUpdate
  windows?: DraftWindows
  contacts?: DraftContacts
  propertyDetails?: DraftPropertyDetailsUpdate
  boxQuantity?: number
  /** مدخلات الحاسبة الاختيارية (تُرسل مع boxQuantity). */
  boxCalculator?: BoxCalculatorDraftInput | null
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

/* ---------- GET /v1/orders/{orderId} : الاستجابة تختلف حسب الحالة (Swagger: oneOf) ---------- */

/** OrderStopResponseDto: توقف محفوظ لطلب غير مسودة (بدون `applicable`). */
export interface OrderStop {
  addressId: string | null
  snapshot: DraftAddressSnapshot
  stopType: DraftStop['stopType']
  sequenceNo: number
  window: OrderWindow | null
  contactName: string | null
  contactPhone: string | null
}

/** OrderRequestDetailsResponseDto: التفاصيل المحفوظة للطلب بعد خروجه من DRAFT. لا يوجد `requirements`. */
export interface OrderRequestDetails {
  customerNotes: string | null
  boxQuantity: number | null
  propertyDetails: { areaM2: number | null; roomsCount: number | null } | null
  tripCount: number | null
  inspectionRequested: boolean | null
  extraComponentCodes: string[]
  temporaryStorage: DraftStorage
  pendingWindows?: DraftWindows
  pendingContacts?: DraftContacts
}

/** OrderMilestonesResponseDto: كل الحقول موجودة دائماً وقد تكون null. */
export interface OrderMilestones {
  confirmedAt: string | null
  completedAt: string | null
  closedAt: string | null
  cancelledAt: string | null
  storageCompletedAt: string | null
}

/** OrderDetailsResponseDto: تفاصيل طلب غير مسودة. المبالغ والعروض تأتي من Quotes API وليس من هنا. */
export interface OrderDetails extends OrderSummary {
  stops: OrderStop[]
  requestDetails: OrderRequestDetails
  milestones: OrderMilestones
  /** فارغة حتى تُربط سياسات دورة حياة الطلب في الباك (Swagger). */
  allowedActions: string[]
}

/** نتيجة GET /v1/orders/{orderId}: DraftDetails عند DRAFT وإلا OrderDetails. */
export type OrderDetailsResult = DraftDetails | OrderDetails

export const isDraftDetails = (details: OrderDetailsResult): details is DraftDetails => details.status === 'DRAFT'
export const isOrderDetails = (details: OrderDetailsResult): details is OrderDetails => details.status !== 'DRAFT'

/* ---------- GET /v1/orders/{orderId}/timeline ---------- */

export type CustomerTimelineEventType = 'ORDER_CREATED' | 'STATUS_CHANGED' | 'STORAGE_COMPLETED'

/** `eventType` و`occurredAt` دائماً موجودان؛ `status` و`fromStatus` حسب نوع الحدث. */
export interface CustomerTimelineEvent {
  eventType: CustomerTimelineEventType
  occurredAt: string
  /** الحالة الأولية أو الناتجة؛ غائبة في STORAGE_COMPLETED. */
  status?: OrderStatus
  /** الحالة السابقة؛ موجودة فقط في STATUS_CHANGED. */
  fromStatus?: OrderStatus
}

/** Retained for the unused local-only order fixture. */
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

/** Retained for the unused legacy mock fixture. */
export interface BoxItem { id: number; name: string }

export type OrderTab = 'all' | 'drafts'
