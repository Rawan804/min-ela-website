import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { MapPin } from 'lucide-react'
import { getAreas, getGovernorates, type AddressInput, type AddressView } from '../../catalog/api/catalogApi'
import MapPicker from '../../booking/components/MapPicker'
import { addressFormValuesFromView, buildAddressInput } from '../utils/addressForm'
import type { AddressFormValues } from '../utils/addressForm'

interface Props {
  initialAddress?: AddressView
  isSaving: boolean
  submitLabel: string
  error?: string | null
  onSubmit: (input: AddressInput, values: AddressFormValues) => void
  onCancel: () => void
}

const ELEVATOR_TYPES: AddressInput['elevatorType'][] = ['NONE', 'PASSENGER', 'FREIGHT']
const PROPERTY_TYPES: AddressInput['propertyType'][] = ['APARTMENT', 'HOUSE', 'VILLA', 'OFFICE', 'WAREHOUSE', 'SHOP', 'OTHER']

const elevatorTypeFromInput = (value: string) => ELEVATOR_TYPES.find((type) => type === value) ?? null
const propertyTypeFromInput = (value: string) => PROPERTY_TYPES.find((type) => type === value) ?? null

export default function AddressForm({ initialAddress, isSaving, submitLabel, error, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState(() => addressFormValuesFromView(initialAddress))
  const [mapOpen, setMapOpen] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const governorates = useQuery({ queryKey: ['governorates'], queryFn: getGovernorates, staleTime: 30 * 60_000 })
  const areas = useQuery({
    queryKey: ['areas', values.governorateId],
    queryFn: () => getAreas(values.governorateId!),
    enabled: values.governorateId !== null,
    staleTime: 30 * 60_000,
  })

  const update = (patch: Partial<AddressFormValues>) => {
    setValues((current) => ({ ...current, ...patch }))
    setValidationError(null)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setValidationError(null)
    const result = buildAddressInput(values)
    if (typeof result === 'string') {
      setValidationError(result)
      return
    }
    onSubmit(result, values)
  }

  return (
    <form className="acc-address-form grid gap-3 sm:grid-cols-2" noValidate onSubmit={submit}>
      <label className="text-sm font-bold">اسم العنوان<input className="field mt-2" required maxLength={50} value={values.label} onChange={(event) => update({ label: event.target.value })} /></label>
      <label className="text-sm font-bold">عنوان الشارع<input className="field mt-2" required maxLength={500} value={values.addressLine} onChange={(event) => update({ addressLine: event.target.value })} /></label>
      <label className="text-sm font-bold">البناء (اختياري)<input className="field mt-2" maxLength={100} value={values.building} onChange={(event) => update({ building: event.target.value })} /></label>
      <label className="text-sm font-bold">رقم الطابق<input className="field mt-2" type="number" min={-10} max={200} required value={values.floorNo} onChange={(event) => update({ floorNo: event.target.value })} /></label>
      <label className="text-sm font-bold">المحافظة
        <select className="field mt-2" required value={values.governorateId ?? ''} onChange={(event) => update({ governorateId: event.target.value ? Number(event.target.value) : null, areaId: '' })}>
          <option value="">اختر المحافظة</option>
          {(governorates.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      {governorates.isError && <p role="alert" className="text-sm text-coral">تعذر تحميل المحافظات. <button type="button" className="underline" onClick={() => void governorates.refetch()}>إعادة المحاولة</button></p>}
      <label className="text-sm font-bold">المنطقة
        <select className="field mt-2" required disabled={values.governorateId === null || areas.isPending} value={values.areaId} onChange={(event) => update({ areaId: event.target.value })}>
          <option value="">{areas.isPending ? 'جارٍ تحميل المناطق…' : 'اختر المنطقة'}</option>
          {(areas.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}{item.isCovered ? '' : ' (خارج التغطية)'}</option>)}
        </select>
      </label>
      <label className="text-sm font-bold">نوع العقار
        <select className="field mt-2" value={values.propertyType ?? ''} onChange={(event) => update({ propertyType: propertyTypeFromInput(event.target.value) })}>
          <option value="APARTMENT">شقة</option><option value="HOUSE">منزل</option><option value="VILLA">فيلا</option><option value="OFFICE">مكتب</option><option value="WAREHOUSE">مستودع</option><option value="SHOP">متجر</option><option value="OTHER">أخرى</option>
        </select>
      </label>
      <label className="text-sm font-bold">نوع المصعد
        <select className="field mt-2" value={values.elevatorType ?? ''} onChange={(event) => update({ elevatorType: elevatorTypeFromInput(event.target.value) })}>
          <option value="NONE">لا يوجد</option><option value="PASSENGER">مصعد ركاب</option><option value="FREIGHT">مصعد بضائع</option>
        </select>
      </label>
      <label className="sm:col-span-2 text-sm font-bold">ملاحظات الوصول<input className="field mt-2" maxLength={1000} value={values.accessNotes} onChange={(event) => update({ accessNotes: event.target.value })} /></label>
      <div className="sm:col-span-2">
        <button type="button" className="btn-light gap-2" onClick={() => setMapOpen(true)}><MapPin size={16} />{values.location ? `${values.location.areaName ?? 'الموقع محدد'} — تعديل الموقع` : 'حدد الموقع على الخريطة'}</button>
        {values.location?.isCovered === false && <p className="mt-2 text-sm text-coral">الموقع خارج نطاق التغطية الحالي.</p>}
      </div>
      {validationError && <p role="alert" className="sm:col-span-2 text-sm text-coral">{validationError}</p>}
      {error && <p role="alert" className="sm:col-span-2 text-sm text-coral">{error}</p>}
      {areas.isError && <p role="alert" className="sm:col-span-2 text-sm text-coral">تعذر تحميل مناطق المحافظة. <button type="button" className="underline" onClick={() => void areas.refetch()}>إعادة المحاولة</button></p>}
      <div className="sm:col-span-2 flex flex-wrap gap-2">
        <button type="submit" className="btn-coral" disabled={isSaving || areas.isError}>{isSaving ? 'جارٍ الحفظ…' : submitLabel}</button>
        <button type="button" className="btn-light" onClick={onCancel} disabled={isSaving}>إلغاء</button>
      </div>
      <MapPicker open={mapOpen} title="العنوان" location={values.location} onClose={() => setMapOpen(false)} onConfirm={(next) => update({
        location: next,
        areaId: next.areaId ?? '',
        governorateId: next.governorateId ?? null,
      })} />
    </form>
  )
}
