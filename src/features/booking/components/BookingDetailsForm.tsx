import { useState, type FormEvent } from 'react'
import { ArrowLeft, MapPin } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useBookingStore } from '../../../app/store/useBookingStore'
import BoxQuantitySection from './BoxQuantitySection'
import BoxScheduleSection from './BoxScheduleSection'
import MapAddressField from './MapAddressField'
import TemporaryStorageOption from './TemporaryStorageOption'
import { getLocationLabel } from '../utils/locationLabel'
import { getScheduleValidationError } from '../utils/bookingSchedule'

export default function BookingDetailsForm() {
  const navigate = useNavigate()
  const boxCount = useBookingStore((state) => state.boxCount)
  const boxCountMode = useBookingStore((state) => state.boxCountMode)
  const boxSchedule = useBookingStore((state) => state.boxSchedule)
  const origin = useBookingStore((state) => state.origin)
  const destination = useBookingStore((state) => state.destination)
  const setOrigin = useBookingStore((state) => state.setOrigin)
  const setDestination = useBookingStore((state) => state.setDestination)
  const [submitAttempted, setSubmitAttempted] = useState(false)

  const isBoxCountValid = boxCountMode === 'manual' && Number.isInteger(boxCount) && boxCount > 0
  const isOriginValid = origin?.latitude !== undefined && origin.longitude !== undefined
  const isDestinationValid = destination?.latitude !== undefined && destination.longitude !== undefined
  const scheduleError = getScheduleValidationError(boxSchedule)
  const canContinue = isBoxCountValid && !scheduleError && isOriginValid && isDestinationValid
  const formHints = [
    !isBoxCountValid
      ? boxCountMode === 'calculator'
        ? 'اختر الإدخال اليدوي لإضافة عدد الصناديق.'
        : 'أدخل عدد الصناديق.'
      : null,
    scheduleError,
    !isOriginValid || !isDestinationValid
      ? 'حدد نقطتي التوصيل والاسترجاع على الخريطة.'
      : null,
  ].filter((hint): hint is string => Boolean(hint))

  const continueToSummary = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitAttempted(true)
    if (!canContinue) return
    navigate('/quote')
  }

  return (
    <form onSubmit={continueToSummary} className="space-y-4">
      <section className="card">
        <h2 className="text-xl font-extrabold">كم صندوقاً تحتاج؟</h2>
        <p className="mt-2 text-sm leading-6 text-navy/65">
          أدخل العدد مباشرة، أو افتح خيار الحاسبة إذا كنت بحاجة للمساعدة.
        </p>
        <BoxQuantitySection />
        {submitAttempted && !isBoxCountValid && (
          <p role="alert" className="mt-3 text-sm text-coral">
            {boxCountMode === 'calculator'
              ? 'الحاسبة غير مفعّلة بعد؛ اختر الإدخال اليدوي للمتابعة.'
              : 'أدخل عدداً صحيحاً أكبر من صفر للمتابعة.'}
          </p>
        )}
      </section>

      <BoxScheduleSection />
      {submitAttempted && scheduleError && (
        <p role="alert" className="-mt-2 text-sm text-coral">{scheduleError}</p>
      )}

      <TemporaryStorageOption />

      <section className="card">
        <h2 className="text-xl font-extrabold">مسار النقلة</h2>
        <p className="mt-2 text-sm leading-6 text-navy/65">
          حدد نقطتي الانطلاق والوجهة، وسيظهر المسار بينهما.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <MapAddressField
            id="booking-origin"
            label="من"
            value={origin}
            onChange={setOrigin}
          />
          <MapAddressField
            id="booking-destination"
            label="إلى"
            value={destination}
            onChange={setDestination}
          />
        </div>
        <div
          className="booking-route mt-5 flex items-center gap-2 rounded-2xl px-3 py-4 sm:gap-4 sm:px-5"
          dir="rtl"
          aria-label={`المسار من ${getLocationLabel(origin, 'غير محدد')} إلى ${getLocationLabel(destination, 'غير محدد')}`}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-coral shadow-sm sm:size-10">
              <MapPin size={18} />
            </span>
            <span className="min-w-0">
              <span className="block text-[0.65rem] font-bold text-navy/50">من</span>
              <span className="block truncate text-xs font-extrabold text-navy sm:text-sm">
                {getLocationLabel(origin, 'موقع الانطلاق')}
              </span>
            </span>
          </div>

          <div
            className="booking-route__track h-1 min-w-10 flex-[0.6] rounded-full sm:min-w-20"
            aria-hidden="true"
          />

          <div className="flex min-w-0 flex-1 items-center justify-end gap-2 text-end sm:gap-3">
            <span className="min-w-0">
              <span className="block text-[0.65rem] font-bold text-navy/50">إلى</span>
              <span className="block truncate text-xs font-extrabold text-navy sm:text-sm">
                {getLocationLabel(destination, 'الوجهة')}
              </span>
            </span>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-teal shadow-sm sm:size-10">
              <MapPin size={18} />
            </span>
          </div>
        </div>
        {submitAttempted && (!isOriginValid || !isDestinationValid) && (
          <p role="alert" className="mt-3 text-sm text-coral">
            ابحث وحدد نقطتي التوصيل والاسترجاع على الخريطة للمتابعة.
          </p>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/book" className="font-bold text-navy underline underline-offset-4">
          رجوع لاختيار الخدمة
        </Link>
        <button type="submit" className="btn-coral gap-2">
          عرض ملخص الطلب
          <ArrowLeft size={17} />
        </button>
      </div>
      {!canContinue && (
        <p className="text-end text-xs text-navy/55">
          {formHints.join(' ')}
        </p>
      )}
    </form>
  )
}
