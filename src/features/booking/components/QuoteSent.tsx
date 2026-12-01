import { useNavigate } from 'react-router-dom'
export default function QuoteSent() {
  const navigate = useNavigate()
  return <div className="mx-auto max-w-xl px-5 py-24 text-center"><h1 className="text-3xl font-extrabold">وصلنا طلبك</h1><p className="mt-4">سيراجع فريقنا التفاصيل ويرسل لك السعر النهائي.</p><button className="btn-coral mt-8" onClick={() => navigate('/orders')}>تابع طلباتي</button></div>
}
