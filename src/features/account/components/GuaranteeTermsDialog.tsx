import type { DepositPublicView } from '../types/account.types'
import { formatMoney } from '../utils/format'
import Modal from './Modal'

/**
 * The spec has no endpoint for deposit terms text, and we do not write legal terms ourselves.
 * This dialog therefore shows the real ledger figures; the official terms are part of the accepted quote.
 */
export default function GuaranteeTermsDialog({ deposit, onClose }: { deposit: DepositPublicView; onClose: () => void }) {
  const money = (v: string) => formatMoney(v, deposit.currencyCode)
  const rows: Array<[string, string]> = [
    ['قيمة الضمان المطلوبة', money(deposit.requiredDeposit)],
    ['المحصّل فعليًا', money(deposit.actualCollected)],
    ['المحتجز حاليًا', money(deposit.effectiveHeld)],
    ['الخصومات المعتمدة', money(deposit.deductions)],
    ['المستحق للاسترداد', money(deposit.refundDue)],
    ['قيد الاسترداد', money(deposit.refundPending)],
    ['المسترد', money(deposit.refunded)],
  ]
  return (
    <Modal title="شروط الضمان" onClose={onClose}>
      <p className="acc-modal__text">الشروط المعتمدة للضمان موضحة ضمن عرض السعر الذي وافقت عليه. هذا ملخص لحالة ضمانك الحالية:</p>
      <dl className="acc-modal__summary">{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <p className="acc-modal__hint">سيظهر النص الكامل لشروط الضمان هنا عند توفره من النظام.</p>
      <div className="acc-modal__actions"><button type="button" className="acc-btn acc-btn--navy" onClick={onClose}>إغلاق</button></div>
    </Modal>
  )
}
