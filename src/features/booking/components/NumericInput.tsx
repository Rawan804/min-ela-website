import { toArabicDigits } from '../utils/bookingSchedule'

const toLatin = (v: string) => v.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^\d]/g, '')

interface Props { id?: string; value: string; onChange: (value: string) => void; suffix?: string; label: string; placeholder?: string }

/** Digits-only text input that displays Arabic-Indic numerals (as in Figma) and reports Latin digits. */
export default function NumericInput({ id, value, onChange, suffix, label, placeholder }: Props) {
  return (
    <div className="bk-field bk-field--row">
      <input id={id} aria-label={label} inputMode="numeric" autoComplete="off" className="bk-field__input" placeholder={placeholder}
        value={toArabicDigits(value)} onChange={(e) => onChange(toLatin(e.target.value))} />
      {suffix && <span className="bk-field__suffix">{suffix}</span>}
    </div>
  )
}
