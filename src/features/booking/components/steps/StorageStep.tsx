import { useBookingStore } from '../../../../app/store/useBookingStore'
import NumericInput from '../NumericInput'
import RadioRow from '../RadioRow'

/** Duration fields appear only when the user opts in. Declining keeps the typed days but they are never sent. */
export default function StorageStep() {
  const { storage } = useBookingStore((s) => s.data)
  const update = useBookingStore((s) => s.update)
  return (
    <div className="bk-stack bk-stack--lg">
      <RadioRow legend="هل تحتاج تخزينًا مؤقتًا؟" hideLegend value={storage.requested === null ? null : storage.requested ? 'yes' : 'no'}
        options={[{ value: 'yes', label: 'أضف التخزين إلى طلبي' }, { value: 'no', label: 'لا أحتاج تخزينًا' }]}
        onChange={(v) => update({ storage: { ...storage, requested: v === 'yes' } })} />
      {storage.requested && (
        <div className="bk-stack">
          <span className="bk-label">مدة التخزين المتوقعة</span>
          <NumericInput label="مدة التخزين المتوقعة" suffix="أيام" value={storage.days > 0 ? String(storage.days) : ''} placeholder="٧"
            onChange={(v) => update({ storage: { ...storage, days: Number(v || 0) } })} />
          <p className="bk-hint">يُسعَّر التخزين بشكل منفصل حسب المدة والمساحة والتوافر.</p>
        </div>
      )}
    </div>
  )
}
