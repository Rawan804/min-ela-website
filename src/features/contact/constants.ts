import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { ContactFormValues, ContactInfoEntry } from './types/contact.types'

/**
 * Static page content, copied from the Figma frame.
 * The phone numbers, e-mail and address are the placeholders shown in the
 * design and must be replaced with the real company details.
 */
export const CONTACT_INFO: ContactInfoEntry[] = [
  { id: 'phone', label: 'اتصال هاتفي', value: '+963 000 000 000', icon: Phone, ltr: true },
  { id: 'whatsapp', label: 'واتساب', value: '+963 000 000 000', icon: MessageCircle, ltr: true },
  { id: 'email', label: 'البريد الإلكتروني', value: 'info@example.com', icon: Mail, ltr: true },
  { id: 'address', label: 'العنوان', value: 'المدينة، الحي، الشارع', icon: MapPin },
]

export const EMPTY_FORM: ContactFormValues = { fullName: '', phone: '', message: '' }

export const PHONE_PATTERN = /^\+?[0-9\s]{7,20}$/
export const MIN_NAME_LENGTH = 2
export const MIN_MESSAGE_LENGTH = 10

export const FORM_MESSAGES = {
  nameRequired: 'يرجى إدخال اسمك الكامل.',
  phoneInvalid: 'يرجى إدخال رقم هاتف صحيح.',
  messageTooShort: 'يرجى كتابة رسالتك (10 أحرف على الأقل).',
  success: 'وصلتنا رسالتك، وسنتواصل معك قريبًا.',
  error: 'تعذّر إرسال الرسالة. حاول مرة أخرى.',
} as const
