import { Warehouse } from 'lucide-react'
import { useBookingStore } from '../../../app/store/useBookingStore'

export default function TemporaryStorageOption() {
  const requested = useBookingStore((state) => state.temporaryStorageRequested)
  const setRequested = useBookingStore((state) => state.setTemporaryStorageRequested)

  return (
    <section className="rounded-2xl border border-[#e7e2d9] bg-[#fbf8f2] p-4 sm:p-5">
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={requested}
          onChange={(event) => setRequested(event.target.checked)}
          className="mt-1 size-4 accent-navy"
        />
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-navy">
          <Warehouse size={19} />
        </span>
        <span>
          <span className="block font-extrabold">أرغب بخدمة تخزين مؤقت (اختيارية)</span>
          <span className="mt-1 block text-xs leading-5 text-navy/65">
            سجّل هذا الاختيار كطلب مبدئي فقط؛ لا يؤكد توفر السعة أو السعر، وسيتم التحقق منهما قبل اعتماد العرض.
          </span>
        </span>
      </label>
    </section>
  )
}
