import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'

/** Login / Register switch; the highlight slides between the two so the change of page feels continuous. */
export default function AuthSwitch({ mode }: { mode: 'login' | 'register' }) {
  const location = useLocation()
  const items = [{ id: 'login', to: '/login', label: 'تسجيل الدخول' }, { id: 'register', to: '/register', label: 'إنشاء حساب' }] as const
  return (
    <nav className="au-switch" aria-label="الدخول أو إنشاء حساب">
      {items.map((item) => (
        <Link key={item.id} to={`${item.to}${location.search}`} replace className={mode === item.id ? 'is-active' : ''} aria-current={mode === item.id ? 'page' : undefined}>
          {mode === item.id && <motion.span layoutId="au-switch-pill" className="au-switch__pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
          <span className="au-switch__label">{item.label}</span>
        </Link>
      ))}
    </nav>
  )
}
