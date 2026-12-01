import type { BookingLocation, BoxSchedule } from '../types/booking.types'
import { formatScheduleDateTime } from '../utils/bookingSchedule'
import { getLocationLabel } from '../utils/locationLabel'

interface Props {
  serviceName: string
  boxCount: number
  boxSchedule: BoxSchedule
  origin: BookingLocation | null
  destination: BookingLocation | null
  temporaryStorageRequested: boolean
}

export default function QuoteDetails({
  serviceName,
  boxCount,
  boxSchedule,
  origin,
  destination,
  temporaryStorageRequested,
}: Props) {
  return (
    <section className="card">
      <h2 className="text-xl font-extrabold">تفاصيل الخدمة</h2>
      <p className="mt-2 text-lg font-bold text-coral">{serviceName}</p>

      <dl className="mt-3 space-y-2 text-sm">
        {boxCount > 0 && (
          <div className="flex justify-between rounded-xl bg-cream px-5 py-2">
            <dt>عدد الصناديق</dt>
            <dd className="font-bold">{boxCount}</dd>
          </div>
        )}
        {boxSchedule.deliveryDate && boxSchedule.deliveryTime && (
          <div className="flex flex-wrap justify-between gap-2 rounded-xl bg-cream px-5 py-2">
            <dt>موعد وصول الصناديق</dt>
            <dd className="font-bold">{formatScheduleDateTime(boxSchedule.deliveryDate, boxSchedule.deliveryTime)}</dd>
          </div>
        )}
        {boxSchedule.returnDate && boxSchedule.returnTime && (
          <div className="flex flex-wrap justify-between gap-2 rounded-xl bg-cream px-5 py-2">
            <dt>موعد استرجاع الصناديق</dt>
            <dd className="font-bold">{formatScheduleDateTime(boxSchedule.returnDate, boxSchedule.returnTime)}</dd>
          </div>
        )}
        {origin?.formattedAddress && (
          <div className="flex flex-wrap justify-between gap-2 rounded-xl bg-cream px-5 py-2">
            <dt>عنوان توصيل الصناديق</dt>
            <dd className="max-w-[70%] text-end font-bold">{getLocationLabel(origin, 'موقع محدد على الخريطة')}</dd>
          </div>
        )}
        {destination?.formattedAddress && (
          <div className="flex flex-wrap justify-between gap-2 rounded-xl bg-cream px-5 py-2">
            <dt>عنوان استرجاع الصناديق</dt>
            <dd className="max-w-[70%] text-end font-bold">{getLocationLabel(destination, 'موقع محدد على الخريطة')}</dd>
          </div>
        )}
        {temporaryStorageRequested && (
          <div className="rounded-xl border border-sand bg-[#fbf8f2] px-5 py-3">
            <dt className="font-bold">اختيار إضافي: مهتم بتخزين مؤقت</dt>
            <dd className="mt-1 text-xs leading-5 text-navy/70">
              لم يُرسل طلب أو تُحجز سعة؛ المدة والشروط والسعر تحتاج إلى تأكيد.
            </dd>
          </div>
        )}
        <div className="flex justify-between rounded-xl bg-cream px-5 py-2">
          <dt>تكلفة الخدمة الأساسية</dt>
          <dd className="font-bold">بانتظار التسعير</dd>
        </div>
      </dl>

      <div className="mt-3 flex flex-wrap justify-between gap-2 rounded-2xl bg-navy px-5 py-4 text-white">
        <b>إجمالي تكلفة الخدمة</b>
        <span>يُعتمد بعد المراجعة</span>
      </div>
      <h3 className="mt-4 text-lg font-extrabold">الضمان وشروطه</h3>
      <p className="mt-1 text-sm text-coral">
        تظهر القيمة والشروط ضمن عرض السعر الرسمي بعد اعتمادها.
      </p>
    </section>
  )
}
