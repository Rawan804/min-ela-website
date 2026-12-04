import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { MapPin, Pencil, Plus } from 'lucide-react'
import { useAuthStore } from '../../../app/store/useAuthStore'
import AddressForm from '../../addresses/components/AddressForm'
import { createAddress, getAddresses, updateAddress, type AddressInput, type AddressView } from '../../catalog/api/catalogApi'
import type { AddressFormValues } from '../../addresses/utils/addressForm'
import { getErrorMessage } from '../../../shared/services/axiosError'
import { emptyAddress } from '../utils/bookingDefaults'
import type { AddressDraft } from '../types/booking.types'
import { getLocationLabel } from '../utils/locationLabel'

interface Props { id: string; title: string; value: AddressDraft; onChange: (value: AddressDraft) => void }

function toDraft(address: AddressView): AddressDraft {
  return {
    addressId: address.id,
    label: address.label,
    addressLine: address.addressLine,
    building: address.building ?? '',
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
    floor: String(address.floorNo),
    elevatorType: address.elevatorType,
    propertyType: address.propertyType,
  }
}

function draftFromForm(values: AddressFormValues): AddressDraft {
  return {
    location: values.location,
    label: values.label.trim(),
    addressLine: values.addressLine.trim(),
    building: values.building.trim(),
    accessNotes: values.accessNotes.trim(),
    floor: values.floorNo,
    elevatorType: values.elevatorType,
    propertyType: values.propertyType,
  }
}

export default function AddressCard({ id, title, value, onChange }: Props) {
  const token = useAuthStore((state) => state.token)
  const queryClient = useQueryClient()
  const [formAddress, setFormAddress] = useState<AddressView | null | undefined>(undefined)
  const [saveError, setSaveError] = useState<string | null>(null)
  const savedAddresses = useQuery({ queryKey: ['customer-addresses'], queryFn: getAddresses, enabled: Boolean(token) })
  const selectedAddress = savedAddresses.data?.find((address) => address.id === value.addressId)
  const locationLabel = getLocationLabel(value.location, 'لم يتم تحديد موقع بعد')
  const savedLocationLabel = [value.location?.areaName, value.location?.governorateName].filter(Boolean).join('، ') || 'موقع محفوظ'

  const save = useMutation({
    mutationFn: ({ addressId, input }: { addressId?: string; input: AddressInput }) =>
      addressId ? updateAddress(addressId, input) : createAddress(input),
    onSuccess: async (address) => {
      onChange(toDraft(address))
      setFormAddress(undefined)
      setSaveError(null)
      await queryClient.invalidateQueries({ queryKey: ['customer-addresses'] })
    },
    onError: (reason: unknown) => setSaveError(getErrorMessage(reason)),
  })

  return (
    <div className="bk-panel" role="group" aria-labelledby={`${id}-t`}>
      <h3 id={`${id}-t`} className="bk-panel__title">{title}</h3>
      {token && <label className="bk-label-wrap">
        <span className="bk-label">استخدم عنواناً محفوظاً</span>
        <select className="bk-field bk-field--input" value={value.addressId ?? ''} onChange={(event) => {
          setFormAddress(undefined)
          setSaveError(null)
          const address = savedAddresses.data?.find((item) => item.id === event.target.value)
          onChange(address ? toDraft(address) : emptyAddress())
        }}>
          <option value="">{savedAddresses.isPending ? 'جارٍ تحميل العناوين…' : 'اختر عنواناً محفوظاً'}</option>
          {(savedAddresses.data ?? []).map((address) => <option key={address.id} value={address.id}>{address.label} — {address.areaName}</option>)}
        </select>
        {savedAddresses.isError && <span role="alert" className="text-xs text-coral">تعذر تحميل العناوين المحفوظة. <button type="button" className="underline" onClick={() => void savedAddresses.refetch()}>إعادة المحاولة</button></span>}
      </label>}

      {value.addressId ? (
        <div className="mt-4 rounded-2xl bg-cream p-4">
          <div className="flex items-start gap-2">
            <MapPin className="mt-1 shrink-0 text-coral" size={17} />
            <div className="min-w-0">
              <p className="font-bold">{value.label}</p>
              <p className="mt-1 text-sm">{value.addressLine}{value.building ? `، ${value.building}` : ''}</p>
              <p className="mt-1 text-xs text-navy/65">{savedLocationLabel}{value.location?.isCovered === undefined ? '' : ` · ${value.location.isCovered ? 'ضمن نطاق الخدمة' : 'خارج نطاق التغطية'}`}</p>
            </div>
          </div>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div><dt className="text-navy/60">رقم الطابق</dt><dd>{value.floor}</dd></div>
            <div><dt className="text-navy/60">نوع المصعد</dt><dd>{value.elevatorType === 'NONE' ? 'لا يوجد' : value.elevatorType === 'FREIGHT' ? 'مصعد بضائع' : 'مصعد ركاب'}</dd></div>
            <div><dt className="text-navy/60">نوع العقار</dt><dd>{({
              APARTMENT: 'شقة',
              HOUSE: 'منزل',
              VILLA: 'فيلا',
              OFFICE: 'مكتب',
              WAREHOUSE: 'مستودع',
              SHOP: 'متجر',
              OTHER: 'أخرى',
            })[value.propertyType ?? 'OTHER']}</dd></div>
            {value.accessNotes && <div className="sm:col-span-2"><dt className="text-navy/60">ملاحظات الوصول</dt><dd>{value.accessNotes}</dd></div>}
          </dl>
          <button type="button" className="btn-light mt-3 gap-2" disabled={!selectedAddress} onClick={() => {
            if (selectedAddress) {
              setSaveError(null)
              setFormAddress(selectedAddress)
            }
          }}><Pencil size={15} />{savedAddresses.isPending ? 'جارٍ تحميل العنوان…' : 'تعديل العنوان المحفوظ'}</button>
        </div>
      ) : (
        <div className="mt-4">
          <span className="bk-label">الموقع المحدد</span>
          <p className={`bk-field bk-field--text ${value.location?.latitude === undefined ? 'is-empty' : ''}`} role="status">{locationLabel}</p>
        </div>
      )}

      {formAddress === undefined && !selectedAddress && (
        <button type="button" className="btn-light mt-3 gap-2" onClick={() => { setSaveError(null); setFormAddress(null) }}><Plus size={16} />إضافة عنوان جديد</button>
      )}

      {formAddress !== undefined && (
        <div className="mt-4 border-t border-navy/10 pt-4">
          <h4 className="mb-3 font-bold">{formAddress ? 'تعديل العنوان المحفوظ' : 'إضافة عنوان جديد'}</h4>
          <AddressForm
            key={formAddress?.id ?? `${id}-new`}
            initialAddress={formAddress ?? undefined}
            isSaving={save.isPending}
            submitLabel={formAddress ? 'تحديث العنوان' : token ? 'حفظ العنوان' : 'استخدام هذا العنوان'}
            error={saveError}
            onSubmit={(input, values) => {
              if (!token) {
                onChange(draftFromForm(values))
                setFormAddress(undefined)
                setSaveError(null)
                return
              }
              save.mutate({ addressId: formAddress?.id, input })
            }}
            onCancel={() => { setFormAddress(undefined); setSaveError(null) }}
          />
          {!token && <p className="mt-2 text-xs text-navy/60">سيُحفظ العنوان في حسابك بعد تسجيل الدخول عند تأكيد الطلب.</p>}
        </div>
      )}
    </div>
  )
}
