import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LockKeyhole, Pencil, ShieldCheck } from 'lucide-react'
import { getApiErrorCode, getErrorMessage } from '../../../shared/services/axiosError'
import { AuthField } from '../../auth/components/AuthField'
import FormError from '../../auth/components/FormError'
import { isSyrianMobile, normalizePhone } from '../../auth/utils/phone'
import { MinElaLoader, PageSkeleton } from '../../../shared/components/LoadingSkeletons'
import AddressBook from '../components/AddressBook'
import { useAuth } from '../../auth/hooks/useAuth'
import { useAuthStore } from '../../../app/store/useAuthStore'
import {
  changeCustomerPhone,
  getCustomerProfile,
  sendCurrentPhoneOtp,
  sendCustomerEmailOtp,
  sendNewPhoneOtp,
  syncCustomerContacts,
  updateCustomerProfile,
  verifyCurrentPhoneOtp,
  verifyNewPhoneOtp,
} from '../../catalog/api/catalogApi'

function PhoneChange() {
  const queryClient = useQueryClient()
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [operationId, setOperationId] = useState<string | null>(null)
  const [stage, setStage] = useState<'idle' | 'current' | 'new' | 'confirm'>('idle')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [reauthenticationRequired, setReauthenticationRequired] = useState(false)
  const idempotencyKey = useRef<string | null>(null)
  const auth = useAuth()

  const targetPhone = () => {
    if (!isSyrianMobile(phone)) throw new Error('أدخل رقم هاتف سوري صحيحاً.')
    return `0${normalizePhone(phone)}`
  }

  const sendCurrentCode = async () => {
    setError(null)
    setNotice(null)
    setReauthenticationRequired(false)
    try {
      const newPhone = targetPhone()
      setBusy(true)
      const result = await sendCurrentPhoneOtp(newPhone, operationId ?? undefined)
      setOperationId(result.operationId)
      if (result.status === 'already_verified') {
        const next = await sendNewPhoneOtp(result.operationId)
        setStage(next.status === 'already_verified' ? 'confirm' : 'new')
        setNotice(next.status === 'already_verified' ? 'تم تأكيد الرقم الجديد مسبقاً.' : 'أرسلنا رمزاً إلى هاتفك الجديد.')
      } else {
        setStage('current')
        setNotice('أرسلنا رمز التحقق إلى رقمك الحالي.')
      }
    } catch (reason) {
      setReauthenticationRequired(getApiErrorCode(reason) === 'RECENT_AUTHENTICATION_REQUIRED')
      setError(getErrorMessage(reason))
    }
    finally { setBusy(false) }
  }

  const verifyCurrentCode = async () => {
    if (!operationId) return
    setError(null)
    setReauthenticationRequired(false)
    try {
      if (!/^[0-9]{6}$/.test(code)) throw new Error('أدخل رمز التحقق المكوّن من 6 أرقام.')
      setBusy(true)
      await verifyCurrentPhoneOtp(operationId, code)
      const next = await sendNewPhoneOtp(operationId)
      setStage(next.status === 'already_verified' ? 'confirm' : 'new')
      setCode('')
      setNotice(next.status === 'already_verified' ? 'تم تأكيد الرقم الجديد مسبقاً.' : 'تم تأكيد هاتفك الحالي. أرسلنا رمزاً إلى الرقم الجديد.')
    } catch (reason) {
      setReauthenticationRequired(getApiErrorCode(reason) === 'RECENT_AUTHENTICATION_REQUIRED')
      setError(reason instanceof Error && !('response' in reason) ? reason.message : getErrorMessage(reason))
    }
    finally { setBusy(false) }
  }

  const resendCode = async () => {
    if (!operationId) return
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      const result = stage === 'current'
        ? await sendCurrentPhoneOtp(targetPhone(), operationId)
        : await sendNewPhoneOtp(operationId)
      setNotice(result.status === 'already_verified' ? 'تم تأكيد الرقم مسبقاً.' : 'أُعيد إرسال رمز التحقق.')
      if (result.status === 'already_verified' && stage === 'new') setStage('confirm')
    } catch (reason) { setError(getErrorMessage(reason)) }
    finally { setBusy(false) }
  }

  const verifyNewCode = async () => {
    if (!operationId) return
    setError(null)
    setReauthenticationRequired(false)
    try {
      if (!/^[0-9]{6}$/.test(code)) throw new Error('أدخل رمز التحقق المكوّن من 6 أرقام.')
      setBusy(true)
      await verifyNewPhoneOtp(operationId, code)
      setStage('confirm')
      setCode('')
      setNotice('تم تأكيد الرقم الجديد. أكمل تثبيت التغيير.')
    } catch (reason) {
      setReauthenticationRequired(getApiErrorCode(reason) === 'RECENT_AUTHENTICATION_REQUIRED')
      setError(reason instanceof Error && !('response' in reason) ? reason.message : getErrorMessage(reason))
    }
    finally { setBusy(false) }
  }

  const confirmChange = async () => {
    if (!operationId) return
    setError(null)
    setReauthenticationRequired(false)
    try {
      setBusy(true)
      idempotencyKey.current ??= crypto.randomUUID()
      await changeCustomerPhone(operationId, idempotencyKey.current)
      await queryClient.invalidateQueries({ queryKey: ['customer-profile'] })
      setStage('idle')
      setOperationId(null)
      setPhone('')
      idempotencyKey.current = null
      setNotice('تم تحديث رقم الهاتف.')
    } catch (reason) {
      setReauthenticationRequired(getApiErrorCode(reason) === 'RECENT_AUTHENTICATION_REQUIRED')
      setError(getErrorMessage(reason))
    }
    finally { setBusy(false) }
  }

  return (
    <section className="acc-card acc-setting-card">
      <h2 className="acc-card__title">تغيير رقم الهاتف</h2>
      <p className="acc-card__sub">يتطلب الخادم تأكيد الهاتف الحالي والجديد قبل حفظ التغيير.</p>
      <div className="mt-4 max-w-xl">
        <div className="max-w-md">
          <label htmlFor="new-customer-phone" className="mb-2 block text-sm font-semibold text-slate-800">
            رقم الهاتف الجديد
            <span className="mr-1 text-[#E94F37]" aria-hidden="true">*</span>
          </label>
          <div className={`flex min-h-14 items-center overflow-hidden rounded-xl border-2 bg-white transition-all ${stage !== 'idle' ? 'border-slate-200 bg-slate-50' : 'border-slate-300 hover:border-slate-400 focus-within:border-[#E94F37] focus-within:ring-4 focus-within:ring-[#E94F37]/10'}`}>
            <span className="flex h-14 shrink-0 items-center border-l border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-600" dir="ltr">+963</span>
            <input
              id="new-customer-phone"
              name="newCustomerPhone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              dir="ltr"
              value={phone}
              disabled={stage !== 'idle'}
              placeholder="9xxxxxxxx"
              aria-describedby="new-customer-phone-hint"
              onChange={(event) => setPhone(event.target.value.replace(/[^0-9]/g, '').slice(0, 9))}
              className="h-14 min-w-0 flex-1 border-0 bg-transparent px-4 text-left text-base text-slate-900 outline-none placeholder:text-slate-400 focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:text-slate-500"
            />
          </div>
          <p id="new-customer-phone-hint" className="mt-2 text-xs leading-5 text-slate-500">
            أدخل رقمك بدون الصفر الأول بعد مفتاح سوريا، مثال: 9xxxxxxxx.
          </p>
        </div>
        {stage === 'idle' && <button type="button" className="btn-coral mt-3" disabled={busy} onClick={() => void sendCurrentCode()}>{busy ? 'جارٍ إرسال الرمز…' : 'ابدأ التحقق'}</button>}
        {(stage === 'current' || stage === 'new') && <>
          <AuthField className="mt-3" label={stage === 'current' ? 'رمز الهاتف الحالي' : 'رمز الهاتف الجديد'} type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} ltr value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-coral" disabled={busy} onClick={() => void (stage === 'current' ? verifyCurrentCode() : verifyNewCode())}>{busy ? 'جارٍ التحقق…' : 'تأكيد الرمز'}</button>
            <button type="button" className="btn-light" disabled={busy} onClick={() => void resendCode()}>إعادة إرسال الرمز</button>
          </div>
        </>}
        {stage === 'confirm' && <button type="button" className="btn-coral mt-3" disabled={busy} onClick={() => void confirmChange()}>{busy ? 'جارٍ تحديث الهاتف…' : 'تأكيد تغيير الهاتف'}</button>}
        {error && <FormError message={error} />}
        {reauthenticationRequired && <button type="button" className="btn-light mt-3" onClick={() => void auth.reauthenticate()}>أعد تسجيل الدخول ثم كرر المحاولة</button>}
        {notice && <p role="status" className="mt-3 text-sm">{notice}</p>}
      </div>
    </section>
  )
}

function EmailContactSync() {
  const queryClient = useQueryClient()
  const [operationId, setOperationId] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const idempotencyKey = useRef<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const sync = async () => {
    setBusy(true)
    setError(null)
    try {
      const result = await syncCustomerContacts()
      await queryClient.invalidateQueries({ queryKey: ['customer-profile'] })
      setNotice(result.status === 'updated' ? 'تم تحديث البريد من Auth0.' : 'البريد المسجل متزامن بالفعل.')
    } catch (reason) { setError(getErrorMessage(reason)) }
    finally { setBusy(false) }
  }

  const sendCode = async () => {
    setBusy(true)
    setError(null)
    try {
      const result = await sendCustomerEmailOtp(operationId ?? undefined)
      setOperationId(result.operationId)
      setNotice(result.status === 'already_verified' ? 'تم التحقق مسبقاً؛ أكّد المزامنة.' : 'أرسلنا رمز التحقق إلى هاتفك المسجل.')
    } catch (reason) { setError(getErrorMessage(reason)) }
    finally { setBusy(false) }
  }

  const confirmCode = async () => {
    if (!operationId) return
    setBusy(true)
    setError(null)
    try {
      idempotencyKey.current ??= crypto.randomUUID()
      const result = await syncCustomerContacts(operationId, code, idempotencyKey.current)
      await queryClient.invalidateQueries({ queryKey: ['customer-profile'] })
      setOperationId(null)
      setCode('')
      idempotencyKey.current = null
      setNotice(result.status === 'updated' ? 'تم تحديث البريد من Auth0.' : 'البريد المسجل متزامن بالفعل.')
    } catch (reason) { setError(getErrorMessage(reason)) }
    finally { setBusy(false) }
  }

  return (
    <section className="acc-card acc-setting-card">
      <h2 className="acc-card__title">مزامنة البريد </h2>
      <p className="acc-card__sub">تُحدّث بيانات الاتصال الموثقة وفق أهلية الحساب وسياسة الخادم.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-light" disabled={busy} onClick={() => void sync()}>مزامنة البريد</button>
        <button type="button" className="btn-light" disabled={busy} onClick={() => void sendCode()}>{busy ? 'جارٍ الإرسال…' : 'إرسال رمز تحقق للبريد'}</button>
      </div>
      {operationId && <div className="mt-3 flex max-w-xl flex-wrap items-end gap-2">
        <AuthField label="رمز التحقق" type="text" inputMode="numeric" maxLength={6} ltr value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} />
        <button type="button" className="btn-coral" disabled={busy || code.length !== 6} onClick={() => void confirmCode()}>تأكيد المزامنة</button>
      </div>}
      {error && <FormError message={error} />}
      {notice && <p role="status" className="mt-3 text-sm">{notice}</p>}
    </section>
  )
}

export default function CustomerAccountPage() {
  const auth = useAuth()
  const token = useAuthStore((state) => state.token)
  const queryClient = useQueryClient()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const profile = useQuery({ queryKey: ['customer-profile'], queryFn: getCustomerProfile, enabled: auth.isReady && Boolean(token) })
  const saveProfile = useMutation({
    mutationFn: updateCustomerProfile,
    onSuccess: async (data) => {
      queryClient.setQueryData(['customer-profile'], data)
      setFirstName(data.firstName)
      setLastName(data.lastName)
      setIsEditingProfile(false)
      setNotice('تم تحديث بيانات الحساب.')
      setError(null)
    },
    onError: (reason: unknown) => setError(getErrorMessage(reason)),
  })

  useEffect(() => {
    if (profile.data) {
      setFirstName(profile.data.firstName)
      setLastName(profile.data.lastName)
    }
  }, [profile.data])

  const submitProfile = (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setNotice(null)
    if (!firstName.trim() || !lastName.trim()) {
      setError('الاسم الأول واسم العائلة مطلوبان.')
      return
    }
    saveProfile.mutate({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    })
  }

  if (!auth.isReady) return <div className="acc-shell acc-shell--customer"><MinElaLoader label="جارٍ استعادة جلسة Auth0" /></div>
  if (!token) return (
    <div className="acc-shell acc-shell--customer">
      <header className="acc-header"><h1 className="acc-title">حساب العميل</h1><p className="acc-lead">سجّل الدخول عبر Auth0 للوصول إلى حسابك.</p></header>
      {auth.configurationError && <p role="alert" className="mt-4 text-coral">{auth.configurationError}</p>}
      <div className="mt-5 flex gap-3"><Link to="/login" className="btn-coral">تسجيل الدخول</Link><Link to="/register" className="btn-light">إنشاء حساب</Link></div>
    </div>
  )

  if (profile.isPending) return <div className="acc-shell"><PageSkeleton label="جارٍ تحميل بيانات حسابك" /></div>
  if (profile.isError) return (
    <div className="acc-shell acc-shell--customer">
      <header className="acc-header"><h1 className="acc-title">حساب العميل</h1></header>
      <section className="acc-card mt-5" role="alert">
        <h2 className="acc-card__title">تعذر تحميل بيانات الحساب</h2>
        <p className="acc-card__sub">{getErrorMessage(profile.error)}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button className="btn-light" onClick={() => void profile.refetch()}>إعادة المحاولة</button>
          <Link className="btn-coral" to="/register">إكمال تسجيل العميل</Link>
        </div>
      </section>
    </div>
  )

  const customer = profile.data
  if (!customer) return null

  const cancelProfileEdit = () => {
    setFirstName(customer.firstName)
    setLastName(customer.lastName)
    setError(null)
    setNotice(null)
    setIsEditingProfile(false)
  }

  const handleLogout = async () => {
    setLogoutError(null)
    try {
      await auth.logout()
    } catch (reason) {
      setLogoutError(reason instanceof Error ? reason.message : 'تعذر تسجيل الخروج. حاول مجدداً.')
    }
  }

  return (
    <div className="acc-shell acc-shell--customer">
      <header className="acc-header">
        <nav className="acc-crumbs" aria-label="مسار الصفحة"><Link to="/">الرئيسية</Link><span aria-hidden="true">/</span><span aria-current="page">حسابي</span></nav>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="acc-title">أهلاً {customer.firstName}، نقلتك تحت المتابعة.</h1>
            <p className="acc-lead mt-3">بيانات حسابك وعناوينك المحفوظة.</p>
          </div>
          <button type="button" className="btn-light" onClick={() => void handleLogout()}>تسجيل الخروج</button>
        </div>
        {logoutError && <p role="alert" className="mt-3 text-sm text-coral">{logoutError}</p>}
      </header>

      <section className={`acc-card acc-profile${isEditingProfile ? ' is-editing' : ''}`}>
        <div className="acc-profile__top">
          <div className="acc-profile__identity">
            <span className="acc-profile__avatar" aria-hidden="true">{customer.firstName.trim().charAt(0) || 'م'}</span>
            <div>
              <h2 className="acc-card__title">بيانات الحساب</h2>
              <p className="acc-card__sub">عدّل معلوماتك الشخصية، وتابع طرق التواصل المرتبطة بحسابك.</p>
            </div>
          </div>
          <div className="acc-profile__tools">
            <span className={`acc-profile__status${customer.status === 'ACTIVE' ? ' is-active' : ''}`}>
              <ShieldCheck size={16} aria-hidden="true" />
              {customer.status === 'ACTIVE' ? 'حساب نشط' : customer.status === 'SUSPENDED' ? 'حساب موقوف' : 'حساب غير نشط'}
            </span>
            {!isEditingProfile && <button type="button" className="btn-light acc-profile__edit" onClick={() => setIsEditingProfile(true)}>
              <Pencil size={15} aria-hidden="true" /> تعديل البيانات
            </button>}
          </div>
        </div>

        <form className="acc-profile__form" onSubmit={submitProfile}>
          <div className="acc-profile__grid">
            <AuthField label="الاسم الأول" required maxLength={100} value={firstName} readOnly={!isEditingProfile} className={!isEditingProfile ? 'acc-profile__readonly' : ''} hint={!isEditingProfile ? 'قابل للتعديل' : undefined} trailing={!isEditingProfile ? <Pencil className="acc-profile__edit-hint" size={15} aria-hidden="true" /> : undefined} onChange={(event) => setFirstName(event.target.value)} />
            <AuthField label="اسم العائلة" required maxLength={100} value={lastName} readOnly={!isEditingProfile} className={!isEditingProfile ? 'acc-profile__readonly' : ''} hint={!isEditingProfile ? 'قابل للتعديل' : undefined} trailing={!isEditingProfile ? <Pencil className="acc-profile__edit-hint" size={15} aria-hidden="true" /> : undefined} onChange={(event) => setLastName(event.target.value)} />
            <AuthField label="البريد الإلكتروني" type="email" value={customer.email} readOnly ltr hint="يُحدّث عبر مزامنة البريد الموثّق أدناه." trailing={<LockKeyhole className="acc-profile__lock" size={16} aria-hidden="true" />} />
            <AuthField label="رقم الهاتف" type="tel" value={customer.phone} readOnly ltr hint="يمكن تغييره بعد التحقق من الرقمين أدناه." trailing={<LockKeyhole className="acc-profile__lock" size={16} aria-hidden="true" />} />
          </div>
          {error && <FormError message={error} />}
          {notice && <p role="status" className="acc-profile__notice">{notice}</p>}
          {isEditingProfile && (
            <div className="acc-profile__actions">
              <button type="button" className="btn-light" onClick={cancelProfileEdit} disabled={saveProfile.isPending}>إلغاء</button>
              <button type="submit" className="btn-coral" disabled={saveProfile.isPending}>
                {saveProfile.isPending ? 'جارٍ الحفظ…' : 'حفظ التعديلات'}
              </button>
            </div>
          )}
        </form>
      </section>

      <div className="acc-settings-grid">
        <EmailContactSync />
        <PhoneChange />
      </div>
      <AddressBook />
      <section className="acc-card">
        <h2 className="acc-card__title">الطلبات والعروض</h2>
        <p className="acc-card__sub">نسخة الـBackend الحالية لا تتضمن API للطلبات أو عروض الأسعار أو الفواتير أو الضمان. يمكنك استعراض لوحة محلية تجريبية دون إرسال بيانات إلى الخادم.</p>
        <Link to="/account?demo=orders" className="btn-light mt-4 inline-flex">عرض لوحة الطلبات التجريبية</Link>
      </section>
    </div>
  )
}
