import { ArrowLeft, Lock } from 'lucide-react'
import ServiceOption from './ServiceOption'
import { SERVICE_OPTIONS } from '../constants'
import type { ServiceId } from '../types/booking.types'
interface Props { selected: ServiceId; onSelect: (id: ServiceId) => void; onNext: () => void }
export default function ServicePicker({ selected, onSelect, onNext }: Props) {
  return <section className="card"><h2 className="text-xl font-extrabold">كيف نقدر نساعدك؟</h2><p className="mt-2 text-sm">اختر الخدمة الأنسب إلك، والباقي بنرتّبه سوا.</p>
    <div role="radiogroup" className="mt-3 grid gap-3 sm:grid-cols-2">{SERVICE_OPTIONS.map(o => <ServiceOption key={o.id} option={o} selected={selected === o.id} onSelect={() => onSelect(o.id)} />)}</div>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4"><span className="flex items-center gap-2 text-xs"><Lock size={14} />بدون دفع مسبق</span>
      <button className="btn-coral gap-2 py-2" onClick={onNext}>التالي: تفاصيل النقلة<ArrowLeft size={16} /></button></div></section>
}
