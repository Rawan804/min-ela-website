import { useEffect } from 'react'
import LoginForm from '../components/LoginForm'

export default function LoginPage() {
  useEffect(() => { document.title = 'تسجيل الدخول | من إلى' }, [])
  return <LoginForm />
}
