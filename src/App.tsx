import { useState, type FormEvent, type ReactNode } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { Box, Check, ChevronLeft, ChevronRight, Menu, PackageCheck, QrCode, Truck, X } from 'lucide-react'
import './App.css'

const features = [
  { number: '4', title: 'تأجير صناديق فقط', text: 'صناديق نظيفة، معاد تصنيعها. خفيفة، أنيقة، ومتينة، جاهزة لتنقل.' },
  { number: '3', title: 'نقل الاثاث فقط', text: 'نقل آمن للأثاث الصغيرة والكبيرة.' },
  { number: '2', title: 'تأجير صناديق+نقل', text: 'تغليف ونقل وشحن كل عفش.' },
  { number: '1', title: 'النقل الكامل', text: 'فريق متكامل من الباب للباب.' },
]

function Logo() {
  return (
    <Link className="logo" to="/" aria-label="الصفحة الرئيسية">
      <span className="logo-mark" aria-hidden="true">
        <span className="logo-box" />
        <span className="logo-arrow">↗</span>
      </span>
    </Link>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="site-header">
      <div className="header-inner">
        <Logo />
        <button className="mobile-menu" type="button" onClick={() => setOpen(!open)} aria-label="القائمة">
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? 'main-nav open' : 'main-nav'} aria-label="التنقل الرئيسي">
          <NavLink to="/" onClick={() => setOpen(false)}>الرئيسية</NavLink>
          <NavLink to="/about" onClick={() => setOpen(false)}>من نحن</NavLink>
          <NavLink to="/services" onClick={() => setOpen(false)}>خدماتنا</NavLink>
          <NavLink to="/contact" onClick={() => setOpen(false)}>تواصل معنا</NavLink>
        </nav>
        <div className="header-actions">
          <Link className="btn btn-dark btn-small" to="/booking">احجز الآن</Link>
          <Link className="btn btn-light btn-small" to="/login">تسجيل دخول</Link>
          <Link className="btn btn-light btn-small account" to="/signup">إنشاء حساب</Link>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-about">
          <h3>من إلينا، ثقة آمنة وبداية أجمل.</h3>
          <p>صناديق ذكية قابلة لإعادة الاستخدام ونقل سريع وآمن.</p>
          <small>جميع الحقوق محفوظة.</small>
        </div>
        <div className="footer-links">
          <h4>روابط سريعة</h4>
          <Link to="/">الرئيسية</Link>
          <Link to="/services">الخدمات</Link>
          <Link to="/booking">احجز الآن</Link>
        </div>
        <div className="footer-links">
          <h4>تواصل معنا</h4>
          <a href="mailto:hello@minela.sa">تحقق معنا عبر البريد الإلكتروني</a>
          <a href="tel:+966500000000">+966 50 000 0000</a>
        </div>
      </div>
    </footer>
  )
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell" dir="rtl">
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  )
}

function BoxIllustration({ className = '' }: { className?: string }) {
  return (
    <div className={`box-illustration ${className}`} aria-hidden="true">
      <div className="box-stack box-back"><span /></div>
      <div className="box-stack box-front"><span /></div>
    </div>
  )
}

function HomePage() {
  const navigate = useNavigate()
  return (
    <Shell>
      <section className="hero-section">
        <div className="hero-media">
          <div className="moving-house">
            <div className="house"><div className="roof" /><div className="window" /></div>
            <div className="hero-truck"><span /><i /><b /></div>
            <div className="hero-boxes"><div /><div /><div /></div>
          </div>
        </div>
        <div className="hero-copy">
          <small>خدمات متكاملة للنقل والتخزين والتغليف </small>
          <h1>انتقل لبيتك الجديد<br /><strong>بكل سهولة!</strong></h1>
          <p>نوفر لك صناديق بلاستيكية قوية موفرة لـ QR مع فريق نقل وتغليف متكامل يحافظ على أثاثك ويوصلها للباب.</p>
          <div className="hero-actions">
            <button className="btn btn-light" type="button" onClick={() => navigate('/booking')}>احسب عرض سيارتك الآن</button>
            <button className="btn btn-red" type="button" onClick={() => navigate('/booking')}>احسب عرض سيارتك الآن</button>
          </div>
          <button className="quote-card" type="button" onClick={() => navigate('/booking')}>
            <b>صندوق واحد... استخدامات كثيرة</b>
            <span>أغراضك مرتبة، ومكانك الجديد جاهز.</span>
          </button>
        </div>
        <div className="feature-strip">
          {features.map((feature) => (
            <div className="feature-card" key={feature.number}>
              <b>{feature.number}</b>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
              <Link to="/services">اكتشف الخدمة ←</Link>
            </div>
          ))}
        </div>
      </section>

      <section className="measure-section">
        <div className="measure-visual"><BoxIllustration /></div>
        <div className="measure-copy">
          <h2>خدمة على مقاس نقلتك</h2>
          <p>من صندوق واحد إلى نقل كامل، لدينا حل يناسبك بالكامل.</p>
        </div>
      </section>

      <section className="why-section">
        <div className="why-copy">
          <h2>لماذا نحن؟<br />مو بس نقل…<br />كل تفصيلية في مكانها.</h2>
          <ul>
            <li><Check /> تعرف محتوى كل صندوق عبر QR</li>
            <li><Check /> صناديق تحمل أغراضك دون تلف</li>
            <li><Check /> ضمان صندوقك وشروط واضحة</li>
            <li><Check /> فريق يعتني بالتفاصيل من البداية للنهاية</li>
          </ul>
        </div>
        <div className="phone-box-photo">
          <div className="big-blue-box"><QrCode /><span>QR</span></div>
        </div>
      </section>

      <section className="steps-section">
        <h2>ثلاث خطوات... وأنت في مكانك الجديد</h2>
        <div className="steps-line">
          {[
            ['1', 'اختر خدمتكم', 'حدد الصناديق والتعاون والمواعيد.'],
            ['2', 'نجهز نقلتك', 'نؤكد التوصيل ونوصل الصناديق إليك.'],
            ['3', 'انتقل براحة', 'نقل لبيتك وتغليف ونقل كامل.'],
          ].map(([number, title, text]) => (
            <div className="step" key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-section">
        <h2>جاهز لبدايتك الجديدة؟</h2>
        <p>دع ترتيب انتقالك علينا، واستمتع بوصولة لك.</p>
        <Link className="btn btn-light" to="/booking">خليّنا نخطط نقلتك</Link>
      </section>
    </Shell>
  )
}

function BookingPage() {
  const [step, setStep] = useState(1)
  const [selected, setSelected] = useState('صندوق فقط')
  const navigate = useNavigate()
  const choices = [
    ['صندوق فقط', 'تأجير صناديق نظيفة جاهزة للاستخدام', Box],
    ['تأجير صناديق فقط', 'صناديق وتنقل...', PackageCheck],
    ['نقل كامل', 'نقل أثاثك مع فريقك', Truck],
  ] as const
  return (
    <Shell>
      <section className="booking-page">
        <div className="back-row"><button type="button" onClick={() => navigate(-1)}>العودة للخدمات <ChevronRight /></button></div>
        <h1>احجز نقلتك بخطوات بسيطة</h1>
        <div className="wizard">
          <aside className="wizard-summary">
            <div className="summary-icon"><PackageCheck /></div>
            <h3>صناديق آذ...<br />بدايات أريح.</h3>
            <p>مع الكرتون والتعبئة، لن نطلب منك عودة الصناديق أو خدمات نقل منزلية معربة.</p>
            <ul><li>حرية مع توصيل ورجوع آمن</li><li>متابعة صندوقك من البداية للنهاية</li></ul>
            <div className="service-promo"><b>أمن بك من عن التحط</b><p>تأمين خدماتنا على جميع الأثاث</p></div>
          </aside>
          <div className="wizard-main">
            <div className="wizard-tabs">
              {['اختر خدمتنا', 'تفاصيل العلبة', 'شخص ير حل السير'].map((label, index) => (
                <button className={step === index + 1 ? 'active' : ''} type="button" onClick={() => setStep(index + 1)} key={label}>
                  {index + 1 === 1 ? 'أ' : index + 1} <span>{label}</span>
                </button>
              ))}
            </div>
            {step === 1 && (
              <>
                <h2>كيف تقدر تساعدك؟</h2>
                <p className="field-help">اختر الخدمة الأنسب إليك وخلي الباقي علينا.</p>
                <div className="choice-grid">
                  {choices.map(([title, text, Icon]) => (
                    <button className={selected === title ? 'choice active' : 'choice'} type="button" onClick={() => setSelected(title)} key={title}>
                      <span className="choice-check">{selected === title ? <Check /> : ''}</span>
                      <Icon />
                      <b>{title}</b>
                      <small>{text}</small>
                    </button>
                  ))}
                </div>
              </>
            )}
            {step > 1 && (
              <div className="booking-fields">
                <label>مدينة الاستلام<input type="text" placeholder="الرياض" /></label>
                <label>تاريخ الاستلام<input type="date" /></label>
                <label>عدد الصناديق<input type="number" min="1" defaultValue="10" /></label>
              </div>
            )}
            <label className="promo-check"><input type="checkbox" /> عندي صندوق أو كود خصم؟ أدخل الكود عند الحاجة</label>
            <button className="btn btn-red wizard-next" type="button" onClick={() => step < 3 ? setStep(step + 1) : navigate('/quote')}>التالي تأكيد الحجز</button>
          </div>
        </div>
      </section>
    </Shell>
  )
}

function QuotePage() {
  const navigate = useNavigate()
  const [custom, setCustom] = useState(false)
  return (
    <Shell>
      <section className="quote-page">
        <nav className="breadcrumbs"><Link to="/services">الطلب والخدمات</Link><span>مراجعة الطلب</span></nav>
        <h1>ملخص عرض السعر</h1>
        <p>راجع التفاصيل قبل تأكيد الطلب، ومقارن تكامل عروضنا.</p>
        <div className="quote-layout">
          <aside className="quote-how">
            <h2>وشخط من أول خطوة<br />طريقة الدفع تبدأ بعد التنفس — لن يتطلب منك الدفع الآن.</h2>
            <p>هذا ملخص عرض سعر مبدئي للطلب. السعر النهائي بعد تأكد المعلومات والمقاييس والمشاركة.</p>
          </aside>
          <div className="quote-card-main">
            <h2>تفاصيل الخدمة</h2>
            <h3>تأجير صناديق فقط</h3>
            <div className="quote-table">
              <div><b>24</b><span>بالنقال التصميم</span></div>
              <div><b>تكلفة الخدمة الأساسية</b><span>000 ر.س</span></div>
              <button type="button" onClick={() => setCustom(!custom)}>{custom ? 'إخفاء تكلفة النقل' : 'إضافة تكلفة النقل'}</button>
            </div>
            {custom && <div className="custom-cost">تكلفة النقل التقديرية: 150 ر.س</div>}
            <div className="quote-actions">
              <button className="btn btn-red" type="button" onClick={() => navigate('/tracking')}>تأكيد الحجز وإرسال الطلب</button>
              <Link className="btn btn-light" to="/booking">تعديل تفاصيل الطلب</Link>
            </div>
          </div>
        </div>
      </section>
    </Shell>
  )
}

function TrackingPage() {
  const [tab, setTab] = useState<'review' | 'request'>('review')
  return (
    <Shell>
      <section className="tracking-page">
        <nav className="breadcrumbs"><Link to="/services">طلباتي</Link><span>تفاصيل طلب</span></nav>
        <h1>طلبك</h1>
        <p>كل تفاصيل طلبك رقم: من الطلبية حتى إنجازه.</p>
        <div className="tracking-layout">
          <aside className="tracking-tabs">
            <h2>الطلبات السابقة</h2>
            {['النشاط والجدولة', 'طلبك رقم 2026-123', 'مراجعة جميع الأوقاف'].map((label, index) => (
              <button type="button" className={index === 0 ? 'active' : ''} key={label}>{label}</button>
            ))}
          </aside>
          <div className="tracking-main">
            <div className="order-status">
              <h2>طلبك رقم 2026-1234</h2>
              <b>تأجير صناديق فقط</b>
            </div>
            <div className="timeline">
              {[
                ['1', 'مراجعة وتحديد الجدولة', 'تم تأكيد الطلب'],
                ['2', 'تجهيز الصناديق', 'قيد التحضير'],
                ['3', 'استلام الصناديق', 'جاهز للوصول'],
                ['4', 'تم اكتمال الطلب', 'سيتم التواصل معك'],
              ].map(([number, title, text], index) => (
                <div className={index === 0 ? 'done' : ''} key={number}><span>{index === 0 ? <Check /> : number}</span><b>{title}</b><small>{text}</small></div>
              ))}
            </div>
            <div className="details-actions">
              <button className="btn btn-light" type="button" onClick={() => setTab(tab === 'review' ? 'request' : 'review')}>تفاصيل عرض السعر</button>
              <button className="btn btn-red" type="button">عرض صندوق QR</button>
            </div>
            {tab === 'request' && <div className="success-state"><Check /> تم إرسال الطلب بنجاح</div>}
          </div>
        </div>
      </section>
    </Shell>
  )
}

function StoragePage() {
  const [tab, setTab] = useState('content')
  return (
    <Shell>
      <section className="storage-page">
        <nav className="breadcrumbs"><Link to="/services">طلبات / الصناديق الخاصة</Link><span>كل الأغراض معروفة</span></nav>
        <h1>كل غرفك... معروف مكانه</h1>
        <p>امسح رمز QR على الصندوق للوصول إلى قائمة محتوياتك.</p>
        <div className="storage-layout">
          <aside>
            <div className="storage-image"><div className="big-blue-box"><QrCode /><span>QR</span></div></div>
            <div className="storage-help"><h3>أغراضك... خصوصيتك</h3><p>القائمة خاصة لصاحب الصندوق فقط.</p><small>لسنا صدماتك المتاحة...</small></div>
            <div className="storage-help"><h3>محتوى خاص ومخفّي</h3><p>لا يمكن لأحد سوى المالك معرفة محتوى الصندوق.</p></div>
          </aside>
          <div className="storage-main">
            <div className="storage-heading"><h2>الصندوق رقم 03</h2><span>مخزن منذ 2024-04-12</span></div>
            <div className="storage-tabs">
              <button className={tab === 'content' ? 'active' : ''} type="button" onClick={() => setTab('content')}>أطوال الأغنام</button>
              <button className={tab === 'rooms' ? 'active' : ''} type="button" onClick={() => setTab('rooms')}>غرف التخليع</button>
              <button type="button">أواني زجاجية</button>
            </div>
            {['أطوال الأغنام', 'أواني زجاجية', 'أدوات المطبخ'].map((item) => (
              <div className="storage-row" key={item}><b>{item}</b><button type="button">تعديل</button><button type="button">حذف</button></div>
            ))}
            <button className="btn btn-red" type="button">إضافة اسم العرض</button>
            <div className="storage-date"><b>عدد بدء فحص الإرجاع</b><p>تم نقل الصندوق إلى غرفة المعلمة للقراءة فقط.</p></div>
          </div>
        </div>
      </section>
    </Shell>
  )
}

function AuthPage({ signup = false }: { signup?: boolean }) {
  const [error, setError] = useState('')
  const navigate = useNavigate()
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const phone = String(form.get('phone') || '')
    if (phone.length < 9) setError('أدخل رقم الجوال بشكل صحيح')
    else navigate(signup ? '/' : '/tracking')
  }
  return (
    <div className="auth-page" dir="rtl">
      <aside className="auth-brand">
        <h2>نقلّة جديدة،<br />براحة بال أكبر.</h2>
        <div className="auth-illustration"><BoxIllustration /><Truck className="auth-truck" /></div>
        <p>صناديق تعيش أكثر، وتوصّي أقل.</p>
        <small>من أول صندوق، إلى من شقتك الجديدة.</small>
      </aside>
      <main className="auth-form-side">
        <div className="auth-top"><Link to="/">العودة إلى الرئيسية <ChevronLeft /></Link><Logo /></div>
        <form onSubmit={submit}>
          <h1>{signup ? 'إنشاء حساب جديد' : 'أهلاً بعودتك'}</h1>
          <p>{signup ? 'نستقبل الأهل لغفلن نقلاتك.' : 'سهّل دخولك وتابع نقلتك بكل سهولة.'}</p>
          {signup && <label>اسم الكامل<input name="name" type="text" required placeholder="اكتب اسمك الكامل" /></label>}
          <label>{signup ? 'رقم الهاتف الجوال' : 'رقم الهاتف الجوال'}<input name="phone" type="tel" required placeholder="(963+) 5" /></label>
          <label>كلمة المرور<input name="password" type="password" required placeholder="أدخل كلمة المرور" /></label>
          {error && <b className="form-error">{error}</b>}
          {signup && <label className="terms"><input type="checkbox" required /> أوافق على الشروط والأحكام</label>}
          <button className="btn btn-red auth-submit" type="submit">{signup ? 'إنشاء الحساب' : 'تسجيل الدخول'}</button>
          <div className="auth-alt">
            {signup ? <>لديك حساب؟ <Link to="/login">تسجيل الدخول</Link></> : <>ليس لديك حساب؟ <Link to="/signup">إنشاء حساب جديد</Link></>}
          </div>
        </form>
      </main>
    </div>
  )
}

function AboutPage() {
  return <Shell><section className="simple-page"><h1>من نحن</h1><p>نساعدك تنتقل بسهولة وراحة، مع صناديق قابلة لإعادة الاستخدام وخدمة نقل موثوقة.</p></section></Shell>
}

function ServicesPage() {
  return <Shell><section className="simple-page"><h1>خدماتنا</h1><div className="services-grid">{features.map((f) => <article key={f.number}><b>{f.number}</b><h2>{f.title}</h2><p>{f.text}</p><Link className="btn btn-red" to="/booking">احجز الآن</Link></article>)}</div></section></Shell>
}

function ContactPage() {
  return <Shell><section className="simple-page"><h1>تواصل معنا</h1><p>البريد: hello@minela.sa<br />الهاتف: +966 50 000 0000</p></section></Shell>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/quote" element={<QuotePage />} />
        <Route path="/tracking" element={<TrackingPage />} />
        <Route path="/storage" element={<StoragePage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/signup" element={<AuthPage signup />} />
      </Routes>
    </BrowserRouter>
  )
}
