import { forwardRef, type InputHTMLAttributes } from 'react'
const TermsCheckbox = forwardRef<HTMLInputElement, { error?: string } & InputHTMLAttributes<HTMLInputElement>>(({ error, ...rest }, ref) =>
  <div className="mt-4"><label className="flex items-center justify-center gap-3 rounded-xl bg-sand py-3 font-bold"><input ref={ref} type="checkbox" {...rest} />أوافق على الشروط والأحكام</label>
    {error && <span className="text-xs text-coral">{error}</span>}</div>)
export default TermsCheckbox
