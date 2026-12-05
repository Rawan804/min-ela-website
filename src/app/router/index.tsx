import { createBrowserRouter, Navigate } from 'react-router-dom'
import MainLayout from '../../shared/layouts/MainLayout'
import { AuthLayout, LoginPage, RegisterPage } from '../../features/auth'
import { HomePage } from '../../features/home'
import { AboutPage } from '../../features/about'
import { BookingFlowPage, BookingPage } from '../../features/booking'
import { OrdersPage, BoxContentsPage, OrderDetailsPage, QuoteDetailsPage } from '../../features/orders'
import { AccountPage } from '../../features/account'
import { ContactPage } from '../../features/contact'
import AuthCallbackPage from '../../features/auth/pages/AuthCallbackPage'
export const router = createBrowserRouter([
  { path: '/auth/callback', element: <AuthCallbackPage /> },
  { element: <AuthLayout />, children: [{ path: '/login', element: <LoginPage /> }, { path: '/register', element: <RegisterPage /> }] },
  { element: <MainLayout />, children: [
    { path: '/', element: <HomePage /> }, { path: '/about', element: <AboutPage /> }, { path: '/book', element: <BookingPage /> }, { path: '/book/:serviceId', element: <BookingFlowPage /> },
    { path: '/details', element: <Navigate to="/book" replace /> }, { path: '/quote', element: <Navigate to="/book" replace /> },
    { path: '/account', element: <AccountPage /> }, { path: '/orders', element: <OrdersPage /> }, { path: '/boxes', element: <BoxContentsPage /> },
    { path: '/orders/box/24', element: <Navigate to="/boxes" replace /> },
    { path: '/orders/:orderId', element: <OrderDetailsPage /> }, { path: '/orders/:orderId/quotes/:quoteId', element: <QuoteDetailsPage /> },
    { path: '/contact', element: <ContactPage /> }] }])
