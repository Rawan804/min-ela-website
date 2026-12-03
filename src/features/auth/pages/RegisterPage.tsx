import { useEffect } from 'react'
import RegisterForm from '../components/RegisterForm'

export default function RegisterPage() {
  useEffect(() => { document.title = 'إنشاء حساب | من إلى' }, [])
  return <RegisterForm />
}
