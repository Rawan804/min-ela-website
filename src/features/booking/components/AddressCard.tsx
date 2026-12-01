import { useState } from 'react'
import { motion } from 'framer-motion'
import MapPicker from './MapPicker'
import NumericInput from './NumericInput'
import RadioRow from './RadioRow'
import type { AddressDraft } from '../types/booking.types'
import { getLocationLabel } from '../utils/locationLabel'

interface Props { id: string; title: string; value: AddressDraft; onChange: (value: AddressDraft) => void }

/** Figma address panel. The map itself is the project's existing MapPicker (opened by "حدد على الخريطة"). */
export default function AddressCard({ id, title, value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const located = value.location?.latitude !== undefined
  const label = getLocationLabel(value.location, 'لم يتم تحديد موقع بعد')
  return (
    <div className="bk-panel" role="group" aria-labelledby={`${id}-t`}>
      <h3 id={`${id}-t`} className="bk-panel__title">{title}</h3>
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
          <NumericInput label={`رقم الطابق — ${title}`} value={value.floor} placeholder="٠" onChange={(floor) => onChange({ ...value, floor })} />
        </div>
        <RadioRow legend="يوجد مصعد؟" value={value.hasElevator === null ? null : value.hasElevator ? 'yes' : 'no'}
          options={[{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }]} onChange={(v) => onChange({ ...value, hasElevator: v === 'yes' })} />
      </div>
      <MapPicker open={open} title={title} location={value.location} onClose={() => setOpen(false)} onConfirm={(location) => onChange({ ...value, location })} />
    </div>
  )
}
