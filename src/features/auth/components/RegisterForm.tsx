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

  const showProfile = status === 'PHONE_VERIFICATION_REQUIRED' || status === 'READY_TO_PROVISION'
  return (
    <section className="au-form">
      <h1 className="au-title">أنشئ حسابك</h1>
      <p className="au-lead">تتم إدارة كلمة المرور وتسجيل الدخول بأمان عبر Auth0، ثم نتحقق من هاتفك لإنشاء حساب العميل.</p>
      {!auth.isReady ? <p role="status">جارٍ تهيئة المصادقة…</p> : !auth.isAuthenticated ? (
        <>
          <FormError message={auth.configurationError} />
          <button type="button" className="au-submit" disabled={Boolean(auth.configurationError)} onClick={() => void auth.signUp(`/register?returnTo=${encodeURIComponent(returnTo)}`).catch((reason: unknown) => setError(getErrorMessage(reason)))}>
            إنشاء حساب عبر Auth0
          </button>
          <FormError message={error} />
          <SocialLoginButtons mode="register" />
        </>
      ) : status === null ? (
        <div role="status" className="au-notice">{error ?? 'جارٍ التحقق من حالة التسجيل…'} <button type="button" onClick={() => void refreshStatus()}>إعادة المحاولة</button></div>
      ) : status === 'EMAIL_VERIFICATION_REQUIRED' ? (
        <div className="au-notice">
          <p>تحقق من بريدك عبر رسالة Auth0، ثم أعد فحص حالة التسجيل.</p>
          <button type="button" className="au-submit" disabled={busy} onClick={() => void refreshStatus()}>أعد التحقق</button>
        </div>
      ) : showProfile ? (
        <div className="au-form">
          <AuthField label="الاسم الكامل" autoComplete="name" placeholder="مثال: أحمد العلي" value={name} onChange={(event) => setName(event.target.value)} />
          <AuthField label="رقم الهاتف" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="9XX XXX XXX" prefix="+963" ltr value={phone} onChange={(event) => setPhone(event.target.value)} />
          {status === 'PHONE_VERIFICATION_REQUIRED' && !otpSent && <button type="button" className="au-submit" disabled={busy} onClick={() => void sendCode()}>{busy ? 'جارٍ إرسال الرمز…' : 'إرسال رمز التحقق'}</button>}
          {otpSent && status === 'PHONE_VERIFICATION_REQUIRED' && <>
            <AuthField label="رمز التحقق" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} ltr value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} />
            <button type="button" className="au-submit" disabled={busy} onClick={() => void verifyCode()}>{busy ? 'جارٍ التحقق…' : 'تأكيد رقم الهاتف'}</button>
          </>}
          {status === 'READY_TO_PROVISION' && <button type="button" className="au-submit" disabled={busy} onClick={() => void finishRegistration()}>{busy ? 'جارٍ إنشاء الحساب…' : 'إكمال إنشاء الحساب'}</button>}
          <p className="au-hint">سيُرسل الرقم بصيغة محلية موحّدة للتحقق، ولن تُخزّن كلمة المرور في هذا الموقع.</p>
          <FormError message={error} />
          {notice && <p className="au-notice" role="status">{notice}</p>}
        </div>
      ) : null}
    </section>
  )
}
