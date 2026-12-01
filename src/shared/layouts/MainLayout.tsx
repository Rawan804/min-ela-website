
import { Outlet, ScrollRestoration } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function MainLayout() {
  return (
    <div
      dir="rtl"
      className="main-layout flex min-h-screen flex-col overflow-x-clip"
    >
      <Navbar />

      <main className="min-w-0 flex-1 overflow-x-clip">
        <Outlet />
      </main>

      <Footer />

      {/* New pages open at the top; back/forward restores the position. */}
      <ScrollRestoration />
    </div>
  )
}
