import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAuthStore } from '../../../app/store/useAuthStore'
import { getAreas, getAddresses, getGovernorates, createAddress, updateAddress, deleteAddress, type AddressInput, type AddressView } from '../../catalog/api/catalogApi'
import { getErrorMessage } from '../../../shared/services/axiosError'
import type { BookingLocation } from '../../booking/types/booking.types'
import MapPicker from '../../booking/components/MapPicker'

interface AddressForm {
  label: string
  addressLine: string
  building: string
  floorNo: string
  elevatorType: AddressInput['elevatorType']
  propertyType: AddressInput['propertyType']
  accessNotes: string
}

const EMPTY_FORM: AddressForm = {
  label: '',
  addressLine: '',
  building: '',
  floorNo: '0',
  elevatorType: 'NONE',
  propertyType: 'APARTMENT',
  accessNotes: '',
}

export default function AddressBook() {
  const token = useAuthStore((state) => state.token)
  const queryClient = useQueryClient()
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [location, setLocation] = useState<BookingLocation | null>(null)
  const [areaId, setAreaId] = useState('')
  const [governorateId, setGovernorateId] = useState<number | null>(null)
  const [mapOpen, setMapOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const addresses = useQuery({ queryKey: ['customer-addresses'], queryFn: getAddresses, enabled: Boolean(token) })
  const governorates = useQuery({ queryKey: ['governorates'], queryFn: getGovernorates, staleTime: 30 * 60_000 })
  const areas = useQuery({
    queryKey: ['areas', governorateId],
    queryFn: () => getAreas(governorateId!),
    enabled: governorateId !== null,
    staleTime: 30 * 60_000,
  })

  const closeEditor = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setLocation(null)
    setAreaId('')
    setGovernorateId(null)
    setMapOpen(false)
    setError(null)
    setNotice(null)
  }

  // 'new' is the editor's sentinel for the create form; only a real address id may be PATCHed.
  const isExistingAddress = editingId !== null && editingId !== 'new'
  const save = useMutation({
    mutationFn: async (payload: AddressInput) =>
      isExistingAddress ? updateAddress(editingId, payload) : createAddress(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['customer-addresses'] })
      setNotice(isExistingAddress ? 'تم تحديث العنوان.' : 'تم حفظ العنوان.')
      setEditingId(null)
      setForm(EMPTY_FORM)
      setLocation(null)
      setAreaId('')
      setGovernorateId(null)
    },
    onError: (reason: unknown) => setError(getErrorMessage(reason)),
  })

  const remove = useMutation({
    mutationFn: deleteAddress,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['customer-addresses'] }),
    onError: (reason: unknown) => setError(getErrorMessage(reason)),
  })

  const edit = (address: AddressView) => {
    setEditingId(address.id)
    setForm({
      label: address.label,
      addressLine: address.addressLine,
      building: address.building ?? '',
      floorNo: String(address.floorNo),
      elevatorType: address.elevatorType,
      propertyType: address.propertyType,
      accessNotes: address.accessNotes ?? '',
    })
    setLocation({
      formattedAddress: address.addressLine,
      latitude: address.latitude,
      longitude: address.longitude,
      areaId: address.areaId,
      areaName: address.areaName,
      governorateId: address.governorateId,
      governorateName: address.governorateName,
      isCovered: address.isCovered,
    })
    setAreaId(address.areaId)
    setGovernorateId(address.governorateId)
    setError(null)
    setNotice(null)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    if (!location || location.latitude === undefined || location.longitude === undefined) {
      setError('حدد موقع العنوان على الخريطة أولاً.')
      return
    }
    if (!areaId) {
      setError('اختر المنطقة التي يقع فيها العنوان.')
      return
    }
    const floorNo = Number(form.floorNo)
    if (!Number.isInteger(floorNo) || floorNo < -10 || floorNo > 200) {
      setError('أدخل رقم طابق صحيحاً بين -10 و200.')
      return
    }
    const payload: AddressInput = {
      areaId,
      label: form.label.trim(),
      addressLine: form.addressLine.trim(),
      building: form.building.trim() || null,
      floorNo,
      elevatorType: form.elevatorType,
      propertyType: form.propertyType,
      latitude: Number(location.latitude.toFixed(6)),
      longitude: Number(location.longitude.toFixed(6)),
      accessNotes: form.accessNotes.trim() || null,
    }
    save.mutate(payload)
  }

  return (
    <section className="acc-card mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="acc-card__title">عناويني</h2>
          <p className="acc-card__sub">تُحفظ العناوين في حسابك وتُراجع تغطيتها من الخادم.</p>
        </div>
        {!editingId && <button type="button" className="btn-coral gap-2" onClick={() => { setError(null); setNotice(null); setEditingId('new') }}><Plus size={16} />إضافة عنوان</button>}
      </div>

      {addresses.isPending && <p role="status" className="mt-4">جارٍ تحميل العناوين…</p>}
      {addresses.isError && <p role="alert" className="mt-4 text-coral">{getErrorMessage(addresses.error)} <button type="button" className="underline" onClick={() => void addresses.refetch()}>إعادة المحاولة</button></p>}
      {addresses.isSuccess && addresses.data.length === 0 && !editingId && <p className="mt-4 text-sm">لم تحفظ أي عنوان بعد.</p>}

      {addresses.data?.map((address) => (
        <article key={address.id} className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream p-4">
          <div className="flex min-w-0 items-start gap-3">
            <MapPin className="mt-1 shrink-0 text-coral" size={18} />
            <div className="min-w-0">
              <h3 className="font-extrabold">{address.label}</h3>
              <p className="mt-1 text-sm">{address.addressLine}{address.building ? `، ${address.building}` : ''}</p>
              <p className="mt-1 text-xs text-navy/65">{address.areaName}، {address.governorateName} · {address.isCovered ? 'ضمن نطاق الخدمة' : 'خارج نطاق التغطية'}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-light gap-2" onClick={() => edit(address)}><Pencil size={15} />تعديل</button>
            <button type="button" className="btn-light gap-2 text-coral" disabled={remove.isPending} onClick={() => {
              if (window.confirm(`هل تريد حذف عنوان «${address.label}»؟`)) remove.mutate(address.id)
            }}><Trash2 size={15} />حذف</button>
          </div>
        </article>
      ))}

      {editingId && (
        <form className="mt-5 grid gap-3 sm:grid-cols-2" onSubmit={submit}>
          <label className="text-sm font-bold">اسم العنوان<input className="field mt-2" required maxLength={50} value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} /></label>
          <label className="text-sm font-bold">عنوان الشارع<input className="field mt-2" required maxLength={500} value={form.addressLine} onChange={(event) => setForm({ ...form, addressLine: event.target.value })} /></label>
          <label className="text-sm font-bold">البناء (اختياري)<input className="field mt-2" maxLength={100} value={form.building} onChange={(event) => setForm({ ...form, building: event.target.value })} /></label>
          <label className="text-sm font-bold">رقم الطابق<input className="field mt-2" type="number" min={-10} max={200} required value={form.floorNo} onChange={(event) => setForm({ ...form, floorNo: event.target.value })} /></label>
          <label className="text-sm font-bold">المحافظة
            <select className="field mt-2" required value={governorateId ?? ''} onChange={(event) => { setGovernorateId(event.target.value ? Number(event.target.value) : null); setAreaId('') }}>
              <option value="">اختر المحافظة</option>
              {(governorates.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          {governorates.isError && <p role="alert" className="text-sm text-coral">تعذر تحميل المحافظات. <button type="button" className="underline" onClick={() => void governorates.refetch()}>إعادة المحاولة</button></p>}
          <label className="text-sm font-bold">المنطقة
            <select className="field mt-2" required disabled={governorateId === null || areas.isPending} value={areaId} onChange={(event) => setAreaId(event.target.value)}>
              <option value="">{areas.isPending ? 'جارٍ تحميل المناطق…' : 'اختر المنطقة'}</option>
              {(areas.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}{item.isCovered ? '' : ' (خارج التغطية)'}</option>)}
            </select>
          </label>
          <label className="text-sm font-bold">نوع العقار
            <select className="field mt-2" value={form.propertyType} onChange={(event) => setForm({ ...form, propertyType: event.target.value as AddressForm['propertyType'] })}>
              <option value="APARTMENT">شقة</option><option value="HOUSE">منزل</option><option value="VILLA">فيلا</option><option value="OFFICE">مكتب</option><option value="WAREHOUSE">مستودع</option><option value="SHOP">متجر</option><option value="OTHER">أخرى</option>
            </select>
          </label>
          <label className="text-sm font-bold">المصعد
            <select className="field mt-2" value={form.elevatorType} onChange={(event) => setForm({ ...form, elevatorType: event.target.value as AddressForm['elevatorType'] })}>
              <option value="NONE">لا يوجد</option><option value="PASSENGER">مصعد ركاب</option><option value="FREIGHT">مصعد بضائع</option>
            </select>
          </label>
          <label className="sm:col-span-2 text-sm font-bold">ملاحظات الوصول<input className="field mt-2" maxLength={1000} value={form.accessNotes} onChange={(event) => setForm({ ...form, accessNotes: event.target.value })} /></label>
          <div className="sm:col-span-2">
            <button type="button" className="btn-light gap-2" onClick={() => setMapOpen(true)}><MapPin size={16} />{location ? `${location.areaName ?? 'الموقع محدد'} — تعديل الموقع` : 'حدد الموقع على الخريطة'}</button>
            {location?.isCovered === false && <p className="mt-2 text-sm text-coral">الموقع خارج نطاق التغطية الحالي.</p>}
          </div>
          {error && <p role="alert" className="sm:col-span-2 text-sm text-coral">{error}</p>}
          {notice && <p role="status" className="sm:col-span-2 text-sm">{notice}</p>}
          {areas.isError && <p role="alert" className="sm:col-span-2 text-sm text-coral">تعذر تحميل مناطق المحافظة. <button type="button" className="underline" onClick={() => void areas.refetch()}>إعادة المحاولة</button></p>}
          <div className="sm:col-span-2 flex flex-wrap gap-2">
            <button type="submit" className="btn-coral" disabled={save.isPending || areas.isError}>{save.isPending ? 'جارٍ الحفظ…' : editingId === 'new' ? 'حفظ العنوان' : 'تحديث العنوان'}</button>
            <button type="button" className="btn-light" onClick={closeEditor}>إلغاء</button>
          </div>
          <MapPicker open={mapOpen} title="العنوان" location={location} onClose={() => setMapOpen(false)} onConfirm={(next) => {
            setLocation(next)
            setAreaId(next.areaId ?? '')
            setGovernorateId(next.governorateId ?? null)
          }} />
        </form>
      )}
      {error && !editingId && <p role="alert" className="mt-3 text-sm text-coral">{error}</p>}
      {notice && !editingId && <p role="status" className="mt-3 text-sm">{notice}</p>}
    </section>
  )
}
