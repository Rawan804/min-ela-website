import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
  /** Fixed text shown inside the field start (e.g. the country code). */
  prefix?: string
  /** Latin input (email, phone) is typed left-to-right inside the RTL form. */
  ltr?: boolean
  trailing?: ReactNode
}

export const AuthField = forwardRef<HTMLInputElement, FieldProps>(function AuthField({ label, error, hint, prefix, ltr, trailing, className = '', ...rest }, ref) {
  const id = useId()
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined
  return (
    <div className="au-field">
      <label htmlFor={id} className="au-label">{label}</label>
      <div className={`au-control${error ? ' is-invalid' : ''}`}>
        {prefix && <span className="au-prefix" dir="ltr" aria-hidden="true">{prefix}</span>}
        <input id={id} ref={ref} className={`au-input ${className}`} dir={ltr ? 'ltr' : undefined} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />
        {trailing}
      </div>
      {error ? <p id={`${id}-err`} className="au-error" role="alert">{error}</p> : hint ? <p id={`${id}-hint`} className="au-hint">{hint}</p> : null}
    </div>
  )
})

/** Password input with a show/hide button. */
export const PasswordField = forwardRef<HTMLInputElement, Omit<FieldProps, 'type' | 'trailing'>>(function PasswordField(props, ref) {
  const [visible, setVisible] = useState(false)
  return (
    <AuthField ref={ref} {...props} type={visible ? 'text' : 'password'} ltr
      trailing={
        <button type="button" className="au-eye" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} aria-pressed={visible}>
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      } />
  )
})
