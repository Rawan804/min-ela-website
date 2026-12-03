import { useId } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Reveal } from '../../../shared/components/Reveal'
import { FORM_MESSAGES } from '../constants'
import { useContactForm } from '../hooks/useContactForm'

export default function ContactForm() {
  const uid = useId()
  const { values, errors, status, handleChange, handleSubmit } = useContactForm()
  const ids = {
    name: `${uid}-name`,
    phone: `${uid}-phone`,
    message: `${uid}-message`,
  }
  const isSending = status === 'sending'

  return (
    <Reveal className="contact-form-card">
      <form className="contact-form" onSubmit={handleSubmit} noValidate>
        <h2 className="contact-form-title">أو يمكنك إرسال استفسارك وسنقوم بالتواصل معك.</h2>

        <div className="contact-form-row">
          <div className="contact-field">
            <label className="contact-label" htmlFor={ids.name}>الاسم الكامل</label>
            <input
              id={ids.name}
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="اسمك"
              className="contact-input"
              value={values.fullName}
              onChange={handleChange}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? `${ids.name}-error` : undefined}
            />
            {errors.fullName && (
              <p id={`${ids.name}-error`} className="contact-error">{errors.fullName}</p>
            )}
          </div>

          <div className="contact-field">
            <label className="contact-label" htmlFor={ids.phone}>رقم الهاتف</label>
            <input
              id={ids.phone}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="+963 000 000 000"
              className="contact-input contact-input-ltr"
              value={values.phone}
              onChange={handleChange}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? `${ids.phone}-error` : undefined}
            />
            {errors.phone && (
              <p id={`${ids.phone}-error`} className="contact-error">{errors.phone}</p>
            )}
          </div>
        </div>

        <div className="contact-field contact-field-message">
          <label className="contact-label" htmlFor={ids.message}>رسالتك</label>
          <textarea
            id={ids.message}
            name="message"
            className="contact-input contact-textarea"
            value={values.message}
            onChange={handleChange}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={`${ids.message}-hint${errors.message ? ` ${ids.message}-error` : ''}`}
          />
          {errors.message && (
            <p id={`${ids.message}-error`} className="contact-error">{errors.message}</p>
          )}
          <p id={`${ids.message}-hint`} className="contact-hint">نستخدم بياناتك فقط للرد على استفسارك.</p>
        </div>

        <button type="submit" className="contact-submit" disabled={isSending}>
          <span>{isSending ? 'جارٍ الإرسال...' : 'إرسال الرسالة'}</span>
          <ArrowLeft size={16} strokeWidth={2.25} aria-hidden="true" />
        </button>

        <p
          role="status"
          aria-live="polite"
          className={`contact-status ${status === 'error' ? 'contact-status-error' : ''}`}
        >
          {status === 'success' && FORM_MESSAGES.success}
          {status === 'error' && FORM_MESSAGES.error}
        </p>
      </form>
    </Reveal>
  )
}
