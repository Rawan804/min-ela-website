import { z } from 'zod'
import { isSyrianMobile } from '../utils/phone'

const phone = z.string().min(1, 'أدخل رقم هاتفك').refine(isSyrianMobile, 'أدخل رقم هاتف سوري صحيح، مثال: 912 345 678')

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'أدخل بريدك الإلكتروني').email('صيغة البريد الإلكتروني غير صحيحة'),
})

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'اكتب اسمك الكامل').refine((v) => v.split(/\s+/).filter(Boolean).length >= 2, 'اكتب الاسم الأول والأخير'),
  phone,
})

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
