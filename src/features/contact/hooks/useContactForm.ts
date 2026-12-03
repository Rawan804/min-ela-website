import { useCallback, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import {
  EMPTY_FORM,
  FORM_MESSAGES,
  MIN_MESSAGE_LENGTH,
  MIN_NAME_LENGTH,
  PHONE_PATTERN,
} from '../constants'
import { sendContactMessage } from '../services/contact.service'
import type {
  ContactFormErrors,
  ContactFormValues,
  ContactSubmitStatus,
} from '../types/contact.types'

function validate(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {}
  if (values.fullName.trim().length < MIN_NAME_LENGTH) errors.fullName = FORM_MESSAGES.nameRequired
  if (!PHONE_PATTERN.test(values.phone.trim())) errors.phone = FORM_MESSAGES.phoneInvalid
  if (values.message.trim().length < MIN_MESSAGE_LENGTH) errors.message = FORM_MESSAGES.messageTooShort
  return errors
}

export function useContactForm() {
  const [values, setValues] = useState<ContactFormValues>(EMPTY_FORM)
  const [errors, setErrors] = useState<ContactFormErrors>({})
  const [status, setStatus] = useState<ContactSubmitStatus>('idle')
  const [submitted, setSubmitted] = useState(false)

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = event.target
      const next = { ...values, [name]: value } as ContactFormValues
      setValues(next)
      // Once a submit was tried, keep the messages in sync while typing.
      if (submitted) setErrors(validate(next))
      if (status === 'success' || status === 'error') setStatus('idle')
    },
    [status, submitted, values],
  )

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (status === 'sending') return

      setSubmitted(true)
      const found = validate(values)
      setErrors(found)
      if (Object.keys(found).length > 0) return

      setStatus('sending')
      try {
        await sendContactMessage({
          fullName: values.fullName.trim(),
          phone: values.phone.trim(),
          message: values.message.trim(),
        })
        setValues(EMPTY_FORM)
        setSubmitted(false)
        setStatus('success')
      } catch {
        setStatus('error')
      }
    },
    [status, values],
  )

  return { values, errors, status, handleChange, handleSubmit }
}
