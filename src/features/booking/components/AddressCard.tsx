import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import MapPicker from './MapPicker'
import NumericInput from './NumericInput'
import RadioRow from './RadioRow'
import type { AddressDraft, AddressPropertyType } from '../types/booking.types'
import { getLocationLabel } from '../utils/locationLabel'
import { useAuthStore } from '../../../app/store/useAuthStore'
import { getAddresses } from '../../catalog/api/catalogApi'

interface Props { id: string; title: string; value: AddressDraft; onChange: (value: AddressDraft) => void }

/** Figma address panel. The map itself is the project's existing MapPicker (opened by "حدد على الخريطة"). */
export default function AddressCard({ id, title, value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const token = useAuthStore((state) => state.token)
  const savedAddresses = useQuery({ queryKey: ['customer-addresses'], queryFn: getAddresses, enabled: Boolean(token) })
  const located = value.location?.latitude !== undefined
  const label = getLocationLabel(value.location, 'لم يتم تحديد موقع بعد')
  return (
    <div className="bk-panel" role="group" aria-labelledby={`${id}-t`}>
      <h3 id={`${id}-t`} className="bk-panel__title">{title}</h3>
      {token && <label className="bk-label-wrap">
        <span className="bk-label">استخدم عنواناً محفوظاً</span>
        <select className="bk-field bk-field--input" value={selectedAddressId} onChange={(event) => {
          const address = savedAddresses.data?.find((item) => item.id === event.target.value)
          setSelectedAddressId(event.target.value)
          if (!address) return
          onChange({
            addressId: address.id,
            location: {
              formattedAddress: `${address.addressLine}${address.building ? `، ${address.building}` : ''}`,
              latitude: address.latitude,
              longitude: address.longitude,
              areaId: address.areaId,
              areaName: address.areaName,
              governorateId: address.governorateId,
              governorateName: address.governorateName,
              isCovered: address.isCovered,
            },
            floor: String(address.floorNo),
            hasElevator: address.elevatorType !== 'NONE',
            propertyType: address.propertyType,
          })
        }}>
          <option value="">{savedAddresses.isPending ? 'جارٍ تحميل العناوين…' : 'اختر عنواناً محفوظاً'}</option>
          {(savedAddresses.data ?? []).map((address) => <option key={address.id} value={address.id}>{address.label} — {address.areaName}</option>)}
        </select>
        {savedAddresses.isError && <span role="alert" className="text-xs text-coral">تعذر تحميل العناوين المحفوظة. <button type="button" className="underline" onClick={() => void savedAddresses.refetch()}>إعادة المحاولة</button></span>}
      </label>}
      <span className="bk-label">العنوان</span>
      <p className={`bk-field bk-field--text ${located ? '' : 'is-empty'}`} role="status">{label}</p>
      <div className="bk-map-preview">
        <span className="bk-map-preview__area">{located ? label.split('،')[0] : ''}</span>
        <motion.span key={`${value.location?.latitude}-${value.location?.longitude}`} className="bk-map-preview__dot" aria-hidden="true"
          initial={located ? { scale: 0.4 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }} />
        <button type="button" className="bk-btn-outline bk-map-preview__btn" onClick={() => setOpen(true)}>{located ? 'تعديل الموقع' : 'حدد على الخريطة'}</button>
      </div>
      <div className="bk-panel__row">
        <div>
          <span className="bk-label">رقم الطابق</span>
          <NumericInput label={`رقم الطابق — ${title}`} value={value.floor} placeholder="٠" allowNegative onChange={(floor) => onChange({ ...value, floor })} />
        </div>
        <RadioRow legend="يوجد مصعد؟" value={value.hasElevator === null ? null : value.hasElevator ? 'yes' : 'no'}
          options={[{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }]} onChange={(v) => onChange({ ...value, hasElevator: v === 'yes' })} />
      </div>
      <label className="bk-label-wrap">
        <span className="bk-label">نوع العقار</span>
        <select className="bk-field bk-field--input" required value={value.propertyType ?? ''} onChange={(event) => onChange({
          ...value,
          propertyType: (event.target.value || null) as AddressPropertyType | null,
        })}>
          <option value="">اختر نوع العقار</option>
          <option value="APARTMENT">شقة</option>
          <option value="HOUSE">منزل</option>
          <option value="VILLA">فيلا</option>
          <option value="OFFICE">مكتب</option>
          <option value="WAREHOUSE">مستودع</option>
          <option value="SHOP">متجر</option>
          <option value="OTHER">أخرى</option>
        </select>
      </label>
      <MapPicker open={open} title={title} location={value.location} onClose={() => setOpen(false)} onConfirm={(location) => { setSelectedAddressId(''); onChange({ ...value, addressId: undefined, propertyType: null, location }) }} />
    </div>
  )
}
