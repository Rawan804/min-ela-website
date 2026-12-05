import { useBookingStore } from '../../../../app/store/useBookingStore'
import RadioRow from '../RadioRow'
import { getLocalDateValue } from '../../utils/bookingSchedule'

/** Storage dates are required only when the customer opts in. */
export default function StorageStep() {
  const { storage } = useBookingStore((s) => s.data)
  const update = useBookingStore((s) => s.update)
  return (
    <div className="bk-stack bk-stack--lg">
      <RadioRow legend="هل تحتاج تخزينًا مؤقتًا؟" hideLegend value={storage.requested === null ? null : storage.requested ? 'yes' : 'no'}
        options={[{ value: 'yes', label: 'أضف التخزين إلى طلبي' }, { value: 'no', label: 'لا أحتاج تخزينًا' }]}
        onChange={(v) => update({ storage: { ...storage, requested: v === 'yes' } })} />
      {storage.requested && (
        <div className="bk-grid-2">
          <label className="bk-label-wrap">
            <span className="bk-label">تاريخ بداية التخزين</span>
            <input type="date" className="bk-field bk-field--input" min={getLocalDateValue()} value={storage.startDate}
              onChange={(event) => update({ storage: { ...storage, startDate: event.target.value, endDate: storage.endDate && storage.endDate <= event.target.value ? '' : storage.endDate } })} />
          </label>
          <label className="bk-label-wrap">
            <span className="bk-label">تاريخ انتهاء التخزين</span>
            <input type="date" className="bk-field bk-field--input" min={storage.startDate || getLocalDateValue()} value={storage.endDate}
              onChange={(event) => update({ storage: { ...storage, endDate: event.target.value } })} />
          </label>
          <p className="bk-hint bk-span-2">تاريخ الانتهاء هو يوم إخراج الأغراض، ويحسب الخادم مدة التخزين تلقائيًا.</p>
        </div>
      )}
    </div>
  )
}
