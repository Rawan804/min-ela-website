import type { AddressInput, AddressView } from '../../catalog/api/catalogApi'
import type { BookingLocation } from '../../booking/types/booking.types'

export interface AddressFormValues {
  label: string
  addressLine: string
  building: string
  floorNo: string
  elevatorType: AddressInput['elevatorType'] | null
  propertyType: AddressInput['propertyType'] | null
  accessNotes: string
  location: BookingLocation | null
  areaId: string
  governorateId: number | null
}

function isValidAreaId(areaId: string) {
  return /^[1-9][0-9]{0,18}$/.test(areaId)
    && (areaId.length < 19 || areaId <= '9223372036854775807')
}

export function addressFormValuesFromView(address?: AddressView): AddressFormValues {
  if (!address) {
    return {
      label: '',
      addressLine: '',
      building: '',
      floorNo: '0',
      elevatorType: 'NONE',
      propertyType: 'APARTMENT',
      accessNotes: '',
      location: null,
      areaId: '',
      governorateId: null,
    }
  }
  return {
    label: address.label,
    addressLine: address.addressLine,
    building: address.building ?? '',
    floorNo: String(address.floorNo),
    elevatorType: address.elevatorType,
    propertyType: address.propertyType,
    accessNotes: address.accessNotes ?? '',
    location: {
      formattedAddress: address.addressLine,
      latitude: address.latitude,
      longitude: address.longitude,
      areaId: address.areaId,
      areaName: address.areaName,
      governorateId: address.governorateId,
      governorateName: address.governorateName,
      isCovered: address.isCovered,
    },
    areaId: address.areaId,
    governorateId: address.governorateId,
  }
}

export function validateAddressFormValues(values: AddressFormValues): string[] {
  const label = values.label.trim()
  const addressLine = values.addressLine.trim()
  const building = values.building.trim()
  const accessNotes = values.accessNotes.trim()
  const floorNo = Number(values.floorNo)
  const errors: string[] = []

  if (!label || label.length > 50) errors.push('أدخل اسم عنوان بطول لا يتجاوز 50 حرفاً.')
  if (!addressLine || addressLine.length > 500) errors.push('أدخل تفاصيل الشارع بطول لا يتجاوز 500 حرف.')
  if (building.length > 100) errors.push('يجب ألا يتجاوز اسم البناء 100 حرف.')
  if (accessNotes.length > 1000) errors.push('يجب ألا تتجاوز ملاحظات الوصول 1000 حرف.')
  if (!values.floorNo.trim() || !Number.isInteger(floorNo) || floorNo < -10 || floorNo > 200) errors.push('أدخل رقم طابق صحيحاً بين -10 و200.')
  if (!values.elevatorType) errors.push('حدد نوع المصعد.')
  if (!values.propertyType) errors.push('حدد نوع العقار.')
  if (!values.location || values.location.latitude === undefined || values.location.longitude === undefined) {
    errors.push('حدد موقع العنوان على الخريطة أولاً.')
  } else if (!Number.isFinite(values.location.latitude) || values.location.latitude < -90 || values.location.latitude > 90
    || !Number.isFinite(values.location.longitude) || values.location.longitude < -180 || values.location.longitude > 180) {
    errors.push('إحداثيات الموقع غير صالحة.')
  }
  if (!isValidAreaId(values.areaId)) errors.push('اختر منطقة صحيحة لهذا العنوان.')
  return errors
}

export function buildAddressInput(values: AddressFormValues): AddressInput | string {
  const errors = validateAddressFormValues(values)
  const location = values.location
  if (errors.length > 0 || !location || location.latitude === undefined || location.longitude === undefined
    || !values.elevatorType || !values.propertyType) return errors[0] ?? 'بيانات العنوان غير مكتملة.'

  return {
    areaId: values.areaId,
    label: values.label.trim(),
    addressLine: values.addressLine.trim(),
    building: values.building.trim() || null,
    floorNo: Number(values.floorNo),
    elevatorType: values.elevatorType,
    propertyType: values.propertyType,
    latitude: Number(location.latitude.toFixed(6)),
    longitude: Number(location.longitude.toFixed(6)),
    accessNotes: values.accessNotes.trim() || null,
  }
}
