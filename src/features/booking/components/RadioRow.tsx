import { useId } from 'react'

interface Option<T extends string> { value: T; label: string }
interface Props<T extends string> { legend: string; value: T | null; options: Array<Option<T>>; onChange: (value: T) => void; hideLegend?: boolean; disabled?: boolean }

/** Radio group in the Figma "boxed radio" style (نعم / لا, low / medium / high ...). */
export default function RadioRow<T extends string>({ legend, value, options, onChange, hideLegend, disabled }: Props<T>) {
  const name = useId()
  return (
    <fieldset className="bk-fieldset" disabled={disabled}>
      <legend className={hideLegend ? 'sr-only' : 'bk-label'}>{legend}</legend>
      <div className="bk-field bk-radios">
        {options.map((o) => (
          <label key={o.value} className="bk-radio">
            <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
