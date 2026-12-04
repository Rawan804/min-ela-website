import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { getRegistrationStatus, provisionCustomer, sendRegistrationOtp, verifyRegistrationOtp, type RegistrationStatus } from '../api/authApi'
import { useAuth } from '../hooks/useAuth'
import { normalizePhone, isSyrianMobile } from '../utils/phone'
import { getErrorMessage } from '../../../shared/services/axiosError'
import { AuthField } from './AuthField'
import FormError from './FormError'
import SocialLoginButtons from './SocialLoginButtons'
import { getSafeReturnTo } from '../utils/returnTo'

export default function RegisterForm() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const returnTo = getSafeReturnTo(searchParams)
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<RegistrationStatus | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const idempotencyKey = useRef<string | null>(null)

  useEffect(() => {
    if (!auth.isReady || !auth.isAuthenticated || status) return
    let active = true
    getRegistrationStatus()
      .then((result) => { if (active) setStatus(result.status) })
      .catch((reason: unknown) => { if (active) setError(getErrorMessage(reason)) })
    return () => { active = false }
  }, [auth.isAuthenticated, auth.isReady, status])

  useEffect(() => {
    if (status === 'COMPLETED') navigate(returnTo, { replace: true })
  }, [navigate, returnTo, status])

  const phoneForApi = () => {
    const nationalNumber = normalizePhone(phone)
    if (!isSyrianMobile(phone) || !nationalNumber) throw new Error('أدخل رقم هاتف سوري صحيحاً.')
    return `0${nationalNumber}`
  }

  const profileNames = () => {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length < 2) throw new Error('أدخل الاسم الأول واسم العائلة.')
    return { firstName: parts[0], lastName: parts.slice(1).join(' ') }
  }

  const sendCode = async () => {
    setError(null)
    setNotice(null)
    try {
      profileNames()
      const target = phoneForApi()
      setBusy(true)
      const result = await sendRegistrationOtp(target)
      if (result.status === 'already_verified') {
        const next = await getRegistrationStatus(target)
        setStatus(next.status)
        setNotice(next.status === 'READY_TO_PROVISION' ? 'تم تأكيد رقم الهاتف، أكمل إنشاء الحساب.' : null)
      } else {
        setOtpSent(true)
        setNotice(result.resendAfterSeconds ? `أرسلنا رمزاً. يمكنك طلب رمز جديد بعد ${result.resendAfterSeconds} ثانية.` : 'أرسلنا رمز التحقق إلى هاتفك.')
      }
    } catch (reason) {
      setError(reason instanceof Error && !('response' in reason) ? reason.message : getErrorMessage(reason))
    } finally {
      setBusy(false)
    }
  }

  const verifyCode = async () => {
    setError(null)
    setNotice(null)
    try {
      if (!/^[0-9]{6}$/.test(code)) throw new Error('أدخل رمز التحقق المكوّن من 6 أرقام.')
      const target = phoneForApi()
      setBusy(true)
      await verifyRegistrationOtp(target, code)
      const next = await getRegistrationStatus(target)
      setStatus(next.status)
      setNotice(next.status === 'READY_TO_PROVISION' ? 'تم توثيق رقم الهاتف.' : 'تم التحقق من الرمز.')
    } catch (reason) {
      setError(reason instanceof Error && !('response' in reason) ? reason.message : getErrorMessage(reason))
    } finally {
      setBusy(false)
    }
  }

  const finishRegistration = async () => {
    setError(null)
    try {
      const names = profileNames()
      const target = phoneForApi()
      setBusy(true)
      idempotencyKey.current ??= crypto.randomUUID()
      await provisionCustomer({ ...names, phone: target }, idempotencyKey.current)
      await queryClient.invalidateQueries({ queryKey: ['customer-profile'] })
      navigate(returnTo, { replace: true })
    } catch (reason) {
      setError(reason instanceof Error && !('response' in reason) ? reason.message : getErrorMessage(reason))
    } finally {
      setBusy(false)
    }
  }

  const refreshStatus = async () => {
    setError(null)
    try {
      const next = await getRegistrationStatus(phone ? phoneForApi() : undefined)
      setStatus(next.status)
    } catch (reason) {
      setError(getErrorMessage(reason))
    }
  }

  const showProfile =
    status === 'PHONE_VERIFICATION_REQUIRED' ||
    status === 'READY_TO_PROVISION'

  return (
    <section className="au-form">
      <div className="mb-5 text-center">
        <h1 className="au-title">إنشاء حساب جديد</h1>
        <p className="au-lead">
          انضم إلينا واحصل على تجربة أسهل لتنظيم نقلتك ومتابعة طلباتك.
        </p>
      </div>

      {/* تجهيز الحساب */}
      {!auth.isReady ? (
        <div role="status" className="au-notice text-center">
          جارٍ تجهيز حسابك، يرجى الانتظار...
        </div>

      ) : !auth.isAuthenticated ? (
        <>
     

          <FormError message={auth.configurationError} />

          <button
            type="button"
            className="au-submit"
            disabled={Boolean(auth.configurationError)}
            onClick={() =>
              void auth
                .signUp(`/register?returnTo=${encodeURIComponent(returnTo)}`)
                .catch(() =>
                  setError('تعذر بدء إنشاء الحساب. حاول مرة أخرى لاحقاً.')
                )
            }
          >
            إنشاء حساب جديد
          </button>

          <FormError message={error} />

          <div className="my-4 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200" />
            <span className="text-xs text-slate-400">أو تابع باستخدام</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <SocialLoginButtons mode="register" />
        </>

      ) : status === null ? (
        <div className="au-notice text-center" role="status">
          <p className="mb-2 font-semibold">
            جارٍ التحقق من حالة حسابك...
          </p>
          <p className="mb-3 text-xs">
            نتحقق من خطوات التسجيل لنحدد ما تحتاج إلى إكماله.
          </p>

          <FormError message={error} />

          <button
            type="button"
            className="au-submit"
            onClick={() => void refreshStatus()}
          >
            إعادة المحاولة
          </button>
        </div>

      ) : status === 'EMAIL_VERIFICATION_REQUIRED' ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-xl" aria-hidden="true">✉️</span>
              <h2 className="font-bold text-slate-800">
                أكّد بريدك الإلكتروني
              </h2>
            </div>

            <p className="text-sm leading-7 text-slate-600">
              أرسلنا إليك رسالة لتأكيد بريدك الإلكتروني.
              افتح صندوق الوارد واضغط على رابط التأكيد الموجود في الرسالة
              حتى تتمكن من متابعة إنشاء حسابك.
            </p>

            <p className="mt-2 text-xs text-slate-500">
              لم تجد الرسالة؟ تحقق من مجلد البريد غير المرغوب فيه (Spam).
            </p>
          </div>

          <button
            type="button"
            className="au-submit"
            disabled={busy}
            onClick={() => void refreshStatus()}
          >
            {busy ? 'جارٍ التحقق...' : 'لقد أكدت بريدي، متابعة'}
          </button>

          <FormError message={error} />
        </div>

      ) : showProfile ? (
        <div className="space-y-4">

          {/* توضيح مرحلة التسجيل */}
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                إكمال بيانات الحساب
              </span>
              <span className="text-xs text-coral">
                {status === 'PHONE_VERIFICATION_REQUIRED'
                  ? 'الخطوة 1 من 2'
                  : 'الخطوة 2 من 2'}
              </span>
            </div>

            <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full bg-coral transition-all ${
                  status === 'READY_TO_PROVISION'
                    ? 'w-full'
                    : 'w-1/2'
                }`}
              />
            </div>

            <h2 className="text-sm font-bold text-slate-800">
              {status === 'PHONE_VERIFICATION_REQUIRED'
                ? 'أدخل بياناتك الشخصية'
                : 'تم تأكيد رقم هاتفك'}
            </h2>

            <p className="mt-1 text-xs leading-6 text-slate-500">
              {status === 'PHONE_VERIFICATION_REQUIRED'
                ? 'نحتاج إلى اسمك ورقم هاتفك لإكمال تسجيلك وتفعيل حسابك.'
                : 'بقيت خطوة واحدة فقط! أكمل إنشاء حسابك للبدء باستخدام خدماتنا.'}
            </p>
          </div>

          {/* البيانات الشخصية */}
          <AuthField
            label="الاسم الكامل"
            autoComplete="name"
            placeholder="مثال: أحمد العلي"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />

          <div>
            <AuthField
              label="رقم الهاتف"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="9XX XXX XXX"
              prefix="+963"
              ltr
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />

            <p className="mt-1 text-xs text-slate-500">
              أدخل رقم هاتفك السوري دون رمز الدولة، وسنرسل إليه
              رمز التحقق.
            </p>
          </div>

          {/* إرسال رمز التحقق */}
          {status === 'PHONE_VERIFICATION_REQUIRED' && !otpSent && (
            <button
              type="button"
              className="au-submit"
              disabled={busy}
              onClick={() => void sendCode()}
            >
              {busy ? 'جارٍ إرسال رمز التحقق...' : 'إرسال رمز التحقق'}
            </button>
          )}

          {/* إدخال رمز OTP */}
          {otpSent && status === 'PHONE_VERIFICATION_REQUIRED' && (
            <div className="space-y-3 rounded-xl border border-slate-200 p-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  تأكيد رقم الهاتف
                </h3>
                <p className="mt-1 text-xs leading-6 text-slate-500">
                  أدخل رمز التحقق المكوّن من 6 أرقام الذي أرسلناه
                  إلى رقم هاتفك.
                </p>
              </div>

              <AuthField
                label="رمز التحقق"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                ltr
                placeholder="000000"
                value={code}
                onChange={(event) =>
                  setCode(
                    event.target.value.replace(/\D/g, '').slice(0, 6)
                  )
                }
              />

              <button
                type="button"
                className="au-submit"
                disabled={busy}
                onClick={() => void verifyCode()}
              >
                {busy ? 'جارٍ التحقق...' : 'تأكيد رقم الهاتف'}
              </button>
            </div>
          )}

          {/* إكمال التسجيل */}
          {status === 'READY_TO_PROVISION' && (
            <button
              type="button"
              className="au-submit"
              disabled={busy}
              onClick={() => void finishRegistration()}
            >
              {busy ? 'جارٍ إنشاء حسابك...' : 'إكمال إنشاء الحساب'}
            </button>
          )}

          <FormError message={error} />

          {notice && (
            <p className="au-notice" role="status">
              {notice}
            </p>
          )}

          <p className="text-center text-xs leading-6 text-slate-400">
            بياناتك تساعدنا على تجهيز طلباتك والتواصل معك بخصوص خدمات النقل.
          </p>
        </div>
      ) : null}
    </section>
  )
}
