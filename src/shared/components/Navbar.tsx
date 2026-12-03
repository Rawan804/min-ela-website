import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import { NAV_LINKS } from '../constants/navigation'

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header dir="rtl" className="site-navbar bg-navy text-white">
      <div className="site-navbar-inner flex items-center justify-between gap-4">
        <Link to="/" aria-label="الصفحة الرئيسية" className="shrink-0">
          <Logo size={52} />
        </Link>

      <nav className="hidden items-center gap-5 xl:gap-8 lg:flex" aria-label="التنقل الرئيسي">
  {NAV_LINKS.map((link) => (
<NavLink
  key={link.label}
  to={link.to}
  end={link.to === '/'}
  className={({ isActive }) =>
    `flex items-center gap-1 whitespace-nowrap text-sm font-bold transition-colors hover:text-teal ${
      isActive ? 'nav-link-active' : ''
    }`
  }
>
  {link.label}
</NavLink>
  ))}
</nav>
        <Link to="/book" className="btn-coral hidden shrink-0 lg:inline-flex">
          اطلب الآن
        </Link>

        <div className="hidden shrink-0 items-center gap-4 xl:gap-6 lg:flex">
          <ThemeToggle />
          <Link to="/register" className="whitespace-nowrap text-sm font-bold hover:text-teal">إنشاء حساب</Link>
          <Link to="/login" className="btn-light whitespace-nowrap">تسجيل دخول</Link>
        </div>

        <div className="flex shrink-0 items-center gap-3 lg:hidden">
          <ThemeToggle />
          <Link to="/book" className="btn-coral px-4 py-2">اطلب الآن</Link>
          <button
            className="grid h-10 w-10 place-items-center rounded-lg border border-white/20"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav dir="rtl" className="flex flex-col gap-4 border-t border-white/10 px-5 py-5 lg:hidden" aria-label="قائمة الهاتف">
          {NAV_LINKS.map((link) => (
            <Link key={link.label} to={link.to} onClick={() => setOpen(false)} className="font-bold">
              {link.label}
            </Link>
          ))}
          <Link to="/orders" onClick={() => setOpen(false)}>طلباتي</Link>
          <Link to="/register" onClick={() => setOpen(false)}>إنشاء حساب</Link>
          <Link to="/login" onClick={() => setOpen(false)}>تسجيل دخول</Link>
        </nav>
      )}
    </header>
  )
}
