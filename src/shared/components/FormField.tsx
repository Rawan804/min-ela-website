import { forwardRef, type InputHTMLAttributes } from 'react'
interface P extends InputHTMLAttributes<HTMLInputElement> { label: string; error?: string }
const FormField = forwardRef<HTMLInputElement, P>(({ label, error, ...r }, ref) =>
  <label className="mt-3 block"><span className="mb-1.5 block text-sm font-bold">{label}</span><input ref={ref} className="field" {...r} />{error && <span className="mt-1 block text-xs text-coral">{error}</span>}</label>)
export default FormField
