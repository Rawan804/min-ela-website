import { Minus, Plus } from 'lucide-react'
import NumericInput from './NumericInput'

interface Props { value: number; onChange: (value: number) => void; unit: string; label: string; min?: number }

/** "−  ٣٠ صندوق  +" control from Figma. */
export default function Stepper({ value, onChange, unit, label, min = 1 }: Props) {
  return (
    <div className="bk-stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`إنقاص ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}><Minus size={16} /></button>
      <NumericInput label={label} suffix={unit} value={value > 0 ? String(value) : ''} placeholder="٠" onChange={(v) => onChange(v === '' ? 0 : Number(v))} />
      <button type="button" aria-label={`زيادة ${label}`} onClick={() => onChange(value + 1)}><Plus size={16} /></button>
    </div>
  )
}
