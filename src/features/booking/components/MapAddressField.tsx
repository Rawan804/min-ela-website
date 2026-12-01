import { useState } from 'react'
import { MapPinned } from 'lucide-react'
import MapPicker from './MapPicker'
import type { BookingLocation } from '../types/booking.types'
import { getLocationLabel } from '../utils/locationLabel'

interface Props {
  id: string
  label: string
  value: BookingLocation | null
  onChange: (location: BookingLocation | null) => void
}

export default function MapAddressField({ id, label, value, onChange }: Props) {
  const [isMapOpen, setIsMapOpen] = useState(false)

  return (
    <div className="min-w-0" role="group" aria-labelledby={`${id}-label`}>
      <p id={`${id}-label`} className="mb-2 block text-sm font-bold text-navy">
        {label}
      </p>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <p
          id={id}
          className="field flex min-h-11 min-w-0 items-center truncate text-sm text-navy/75"
          role="status"
        >
          {getLocationLabel(value, 'لم يتم تحديد موقع بعد')}
        </p>
        <button
          type="button"
          onClick={() => setIsMapOpen(true)}
          aria-describedby={id}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-navy/15 px-3 text-xs font-bold text-navy transition hover:border-navy hover:bg-cream sm:px-4 sm:text-sm"
        >
          <MapPinned size={17} />
          <span className="hidden sm:inline">{value?.latitude !== undefined ? 'تعديل الموقع' : 'حدد على الخريطة'}</span>
          <span className="sm:hidden">الخريطة</span>
        </button>
      </div>
      <MapPicker
        open={isMapOpen}
        title={label}
        location={value}
        onClose={() => setIsMapOpen(false)}
        onConfirm={onChange}
      />
    </div>
  )
}
