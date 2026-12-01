import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import Logo from '../components/Logo'
import boxes3d from '../assets/boxes-3d.avif'
import boxScan from '../assets/box-scan.avif'
export default function AuthLayout() {
  const login = useLocation().pathname === '/login'
  return <div dir="ltr" className="grid min-h-screen lg:grid-cols-2">
    <section dir="rtl" className="auth-panel auth-aside order-2 flex flex-col bg-navy text-white lg:order-1">
      <h2 className="auth-heading">{login ? <>نقلة جديدة،<br />براحة بال أكبر.</> : <>كل بداية جديدة،<br />تستحق نقلة أذكى.</>}</h2>
      <div className="auth-visual my-5"><img src={login ? boxes3d : boxScan} alt="" className="auth-image" /></div>
      <h3 className="text-xl font-bold">صناديق تعيش أكثر... وفوضى أقل.</h3><p className="mt-1 text-sm text-teal">من أول صندوق، حتى آخر تفصيلة في مكانك الجديد.</p></section>
    <section dir="rtl" className="auth-panel order-1 bg-cream lg:order-2"><div className="mx-auto max-w-[562px]">
      <div className="flex items-start justify-between"><Logo size={72} /><Link to="/" className="text-sm font-bold">← العودة إلى الرئيسية</Link></div><Outlet /></div></section>
    <ScrollRestoration /></div>
}
