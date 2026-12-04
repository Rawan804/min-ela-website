
import { ArrowLeft } from 'lucide-react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import Logo from '../components/Logo'
import Navbar from '../components/Navbar'
import ThemeToggle from '../components/ThemeToggle'
import Footer from '../components/Footer'

export default function MainLayout() {
  const { pathname } = useLocation()
  const isServiceFlow = /^\/book\/(?:boxes|boxes-move|furniture|full)\/?$/.test(pathname)
  const isOrdersPage = pathname.startsWith('/orders')

  return (
    <div
      dir="rtl"
      className={`main-layout flex min-h-screen flex-col overflow-x-clip${isServiceFlow ? ' main-layout--service-flow' : ''}${isOrdersPage ? ' main-layout--orders' : ''}`}
    >
      <Navbar />
      {isOrdersPage && (
        <header className="mobile-orders-header">
          <Link to="/book" className="mobile-orders-back"><ArrowLeft size={14} /> <span>رجوع</span></Link>
          <div className="mobile-orders-brand">
            <ThemeToggle />
            <Link to="/" aria-label="الصفحة الرئيسية" className="mobile-orders-logo"><Logo size={32} /></Link>
          </div>
        </header>
      )}

      <main className="min-w-0 flex-1 overflow-x-clip">
        <Outlet />
      </main>

      {isOrdersPage && (
        <nav className="mobile-orders-navigation" aria-label="التنقل">
          <Link to="/">الرئيسية</Link>
          <Link to="/orders" aria-current="page">طلباتي</Link>
          <Link to="/book">الخدمات</Link>
        </nav>
      )}
      <Footer />

      {/* New pages open at the top; back/forward restores the position. */}
      <ScrollRestoration />
    </div>
  )
}
