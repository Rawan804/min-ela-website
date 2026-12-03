import { useState } from 'react'
import BoxItemRow from './BoxItemRow'
import type { BoxItem } from '../types/order.types'
interface Props { items: BoxItem[]; onAdd: (name: string) => void; onRename: (id: number, name: string) => void; onRemove: (id: number) => void }
export default function BoxItemsCard({ items, onAdd, onRename, onRemove }: Props) {
  const [name, setName] = useState('')
  const submit = () => { onAdd(name); setName('') }
  return <section className="card"><h2 className="text-2xl font-extrabold">الصندوق # ٠٢٤</h2><p className="mt-1 text-xs">مطبخ · طلب ٢٠٢٦٠١٢٤</p>
    <ul className="mt-4 space-y-2">{items.map(i => <BoxItemRow key={i.id} item={i} onRename={n => onRename(i.id, n)} onRemove={() => onRemove(i.id)} />)}</ul>
    <div className="mt-5 flex flex-col gap-3 sm:flex-row"><input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} placeholder="مناشف المطبخ" className="field flex-1" /><button onClick={submit} className="btn-coral">إضافة اسم الغرض</button></div>
    <p className="mt-3 text-xs">أسماء الأغراض فقط، دون صور أو كميات.</p></section>
}
