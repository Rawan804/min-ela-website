import type { LucideIcon } from 'lucide-react'

export interface ContactInfoEntry {
  id: string
  label: string
  value: string
  icon: LucideIcon
  /** Phone numbers and e-mail addresses read left-to-right inside the RTL page. */
  ltr?: boolean
}

export interface ContactFormValues {
  fullName: string
  phone: string
  message: string
}

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>

export type ContactSubmitStatus = 'idle' | 'sending' | 'success' | 'error'
