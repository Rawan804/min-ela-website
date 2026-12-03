import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import Logo from '../../../shared/components/Logo'
import ThemeToggle from '../../../shared/components/ThemeToggle'
import AuthSwitch from './AuthSwitch'
import MovingIllustration from './illustration/MovingIllustration'
import '../styles/auth.css'

/**
 * Split layout shared by Login and Register. The hero (and its illustration) stays mounted while only the
 * form card changes, so switching between the two pages is a smooth transition, not a page reload.
 */
export default function AuthLayout() {
  const mode = useLocation().pathname === '/register' ? 'register' : 'login'
  return (
    <div className={`au${mode === 'login' ? ' au--login' : ''}`}>
      <aside className="au-hero" aria-label="من إلى">
        <div className="au-hero__copy">
          <h2 className="au-hero__title">  نقلتك الأذكى...<br /></h2>
          <p className="au-hero__lead">خدمات نقل الأثاث، التخزين وتأجير الصناديق بطريقة ذكية ومنظّمة </p>
        </div>
        <div className="au-hero__art"><MovingIllustration className="au-art" /></div>
      </aside>

      <main className="au-main">
        <div className="au-topbar">
          <Link to="/" aria-label="الصفحة الرئيسية" className="au-logo"><Logo size={52} /></Link>
          <div className="au-topbar__actions">
            <Link to="/" className="au-back"><span>العودة إلى الرئيسية</span><ArrowRight size={16} aria-hidden="true" /></Link>
            <ThemeToggle />
          </div>
        </div>
        <div className={`au-card${mode === 'login' ? ' au-card--login' : ''}`}>
          <AuthSwitch mode={mode} />
          <motion.div key={mode} initial={{ opacity: 0, x: mode === 'login' ? -18 : 18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.32, ease: 'easeOut' }}>
            <Outlet />
          </motion.div>
        </div>
      </main>
      <ScrollRestoration />
    </div>
  )
}
