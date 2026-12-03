import { useState } from 'react'
import type { BoxItem } from '../types/order.types'
interface Props { item: BoxItem; onRename: (name: string) => void; onRemove: () => void }
export default function BoxItemRow({ item, onRename, onRemove }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const save = () => { if (draft !== null) onRename(draft); setDraft(null) }
  return <li className="flex items-center justify-between gap-4 rounded-2xl bg-cream px-5 py-3 font-bold">
    {draft === null ? <span>{item.name}</span> : <input autoFocus value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && save()} className="field py-2" />}
    <span className="flex gap-8">{draft === null ? <button onClick={() => setDraft(item.name)}>تعديل</button> : <button onClick={save}>حفظ</button>}<button onClick={onRemove}>حذف</button></span></li>
}
