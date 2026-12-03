import { Link } from 'react-router-dom'
import { isLocalDemoApi } from '../api/account.api'

export default function AccountHeader({ firstName }: { firstName?: string }) {
  return (
    <header className="acc-header">
      <nav className="acc-crumbs" aria-label="مسار الصفحة"><Link to="/">الرئيسية</Link><span aria-hidden="true">/</span><span aria-current="page">حسابي</span></nav>
      <h1 className="acc-title">{firstName ? `أهلاً ${firstName}، نقلتك تحت المتابعة.` : 'أهلاً بك، نقلتك تحت المتابعة.'}</h1>
      <div className="acc-lead-row">
        <p className="acc-lead">طلباتك وعروضك ومستنداتك... كل ما تحتاجه في مكان واحد.</p>
        {isLocalDemoApi && <span className="acc-mock-note">بيانات الطلبات والعروض تجريبية ومحلية</span>}
      </div>
    </header>
  )
}
