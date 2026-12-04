import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAuthStore } from '../../../app/store/useAuthStore'
import AddressForm from '../../addresses/components/AddressForm'
import { getAddresses, createAddress, updateAddress, deleteAddress, type AddressInput, type AddressView } from '../../catalog/api/catalogApi'
import { getErrorMessage } from '../../../shared/services/axiosError'

export default function AddressBook() {
  const token = useAuthStore((state) => state.token)
  const queryClient = useQueryClient()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const addresses = useQuery({ queryKey: ['customer-addresses'], queryFn: getAddresses, enabled: Boolean(token) })

  const closeEditor = () => {
    setEditingId(null)
    setError(null)
  }

  const isExistingAddress = editingId !== null && editingId !== 'new'
  const save = useMutation({
    mutationFn: async (payload: AddressInput) =>
      isExistingAddress ? updateAddress(editingId, payload) : createAddress(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['customer-addresses'] })
      setNotice(isExistingAddress ? 'تم تحديث العنوان.' : 'تم حفظ العنوان.')
      setEditingId(null)
      setError(null)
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
    setError(null)
    setNotice(null)
  }

  return (
    <section className="acc-card mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="acc-card__title">عناويني</h2>
          <p className="acc-card__sub">تُحفظ العناوين في حسابك. استخدمي زر «تعديل» لتحديث تفاصيل أي عنوان.</p>
        </div>
        {!editingId && <button type="button" className="btn-coral gap-2" onClick={() => { setError(null); setNotice(null); setEditingId('new') }}><Plus size={16} />إضافة عنوان</button>}
      </div>

      {addresses.isPending && <p role="status" className="mt-4">جارٍ تحميل العناوين…</p>}
      {addresses.isError && <p role="alert" className="mt-4 text-coral">{getErrorMessage(addresses.error)} <button type="button" className="underline" onClick={() => void addresses.refetch()}>إعادة المحاولة</button></p>}
      {addresses.isSuccess && addresses.data.length === 0 && !editingId && <p className="mt-4 text-sm">لم تحفظ أي عنوان بعد.</p>}

      {addresses.data && addresses.data.length > 0 && (
        <div className="acc-address-grid">
          {addresses.data.map((address) => (
            <article key={address.id} className="acc-address-card">
              <div className="flex min-w-0 items-start gap-2">
                <MapPin className="mt-1 shrink-0 text-coral" size={16} />
                <div className="min-w-0">
                  <h3 className="font-extrabold">{address.label}</h3>
                  <p className="mt-1 text-sm">{address.addressLine}{address.building ? `، ${address.building}` : ''}</p>
                  <p className="mt-1 text-xs text-navy/65">{address.areaName}، {address.governorateName} · {address.isCovered ? 'ضمن نطاق الخدمة' : 'خارج نطاق التغطية'}</p>
                  <p className="acc-address-meta">الطابق {address.floorNo} · {address.elevatorType === 'NONE' ? 'بلا مصعد' : address.elevatorType === 'FREIGHT' ? 'مصعد بضائع' : 'مصعد ركاب'}</p>
                </div>
              </div>
              <div className="acc-address-actions">
                <button type="button" className="btn-light gap-2" onClick={() => edit(address)}><Pencil size={14} />تعديل</button>
                <button type="button" className="btn-light gap-2 text-coral" disabled={remove.isPending} onClick={() => {
                  if (window.confirm(`هل تريد حذف عنوان «${address.label}»؟`)) remove.mutate(address.id)
                }}><Trash2 size={14} />حذف</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {editingId && (
        <div className="mt-5">
          <AddressForm
            key={editingId}
            initialAddress={editingId === 'new' ? undefined : addresses.data?.find((address) => address.id === editingId)}
            isSaving={save.isPending}
            submitLabel={editingId === 'new' ? 'حفظ العنوان' : 'تحديث العنوان'}
            error={error}
            onSubmit={(payload) => save.mutate(payload)}
            onCancel={closeEditor}
          />
        </div>
      )}
      {error && !editingId && <p role="alert" className="mt-3 text-sm text-coral">{error}</p>}
      {notice && !editingId && <p role="status" className="mt-3 text-sm">{notice}</p>}
    </section>
  )
}
