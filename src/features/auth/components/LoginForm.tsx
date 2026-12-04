import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, type LoginValues } from '../schemas/authSchemas'
import { useLogin } from '../hooks/useLogin'
import { AuthField } from './AuthField'
import FormError from './FormError'
import SocialLoginButtons from './SocialLoginButtons'

export default function LoginForm() {
  const { login, isPending, errorMessage } = useLogin()
  const { register, handleSubmit, formState: { errors } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), mode: 'onTouched' })
  return (
    <form noValidate onSubmit={handleSubmit((values) => login(values.email))} className="au-form">
      <h1 className="au-title">أهلاً بعودتك!</h1>
      <p className="au-lead">أدخل بريدك الإلكتروني لتسجيل الدخول ومتابعة طلباتك. أول مرة معنا؟ اختر «إنشاء حساب» بالأعلى.</p>
      <AuthField label="البريد الإلكتروني" type="email" autoComplete="email" placeholder="name@example.com" ltr error={errors.email?.message}
        {...register('email')} />
      <FormError message={errorMessage} />
      <button type="submit" className="au-submit" disabled={isPending}>{isPending ? 'جارٍ تسجيل الدخول…' : 'تسجيل الدخول'}</button>
      <SocialLoginButtons mode="login"/>
    </form>
  )
}
