import { toArabicDigits } from '../utils/bookingSchedule'

const toLatin = (v: string, allowNegative: boolean) => {
  const normalized = v.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^\d-]/g, '')
  if (!allowNegative) return normalized.replace(/-/g, '')
  return `${normalized.startsWith('-') ? '-' : ''}${normalized.replace(/-/g, '')}`
}

interface Props { id?: string; value: string; onChange: (value: string) => void; suffix?: string; label: string; placeholder?: string; allowNegative?: boolean }

/** Displays Arabic-Indic numerals and reports normalized Latin digits. */
export default function NumericInput({ id, value, onChange, suffix, label, placeholder, allowNegative = false }: Props) {
  return (
    <div className="bk-field bk-field--row">
      <input id={id} aria-label={label} inputMode={allowNegative ? 'text' : 'numeric'} autoComplete="off" className="bk-field__input" placeholder={placeholder}
        value={toArabicDigits(value)} onChange={(e) => onChange(toLatin(e.target.value, allowNegative))} />
      {suffix && <span className="bk-field__suffix">{suffix}</span>}
    </div>
  )
}
