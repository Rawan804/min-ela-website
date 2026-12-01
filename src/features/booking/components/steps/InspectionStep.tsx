import { useBookingStore } from '../../../../app/store/useBookingStore'
import type { ServiceId } from '../../types/booking.types'
import RadioRow from '../RadioRow'
import { SlotDateField, SlotTimeField } from '../SlotFields'

/** Optional unless the chosen package requires an inspection for pricing (backend rule). */
export default function InspectionStep({ service }: { service: ServiceId }) {
  const { inspection, selectedPackage } = useBookingStore((s) => s.data)
  const update = useBookingStore((s) => s.update)
  const required = selectedPackage?.inspectionRequired ?? false
  const wants = required || inspection.requested === true
  return (
    <div className="bk-stack bk-stack--lg">
      {required ? (
        <p className="bk-hint" role="status">المعاينة مطلوبة لهذه الباقة قبل التسعير، ومجانية.</p>
      ) : (
        <RadioRow legend="المعاينة قبل النقل" hideLegend value={inspection.requested === null ? null : inspection.requested ? 'yes' : 'no'}
          options={[{ value: 'yes', label: 'أطلب معاينة مجانية' }, { value: 'no', label: 'لا أحتاج معاينة' }]}
          onChange={(v) => update({ inspection: { ...inspection, requested: v === 'yes' } })} />
      )}
      {wants && (
        <>
          <div className="bk-grid-2">
            <SlotDateField label="موعد المعاينة (اختياري)" slot={inspection.slot} onChange={(slot) => update({ inspection: { ...inspection, slot } })} />
            <SlotTimeField label="وقت المعاينة" slot={inspection.slot} service={service} phase="ASSESSMENT" onChange={(slot) => update({ inspection: { ...inspection, slot } })} />
          </div>
          <p className="bk-hint">يُعتمد العرض النهائي بعد مراجعة التفاصيل أو إتمام المعاينة المطلوبة.</p>
        </>
      )}
    </div>
  )
}
