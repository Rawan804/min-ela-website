import { Pencil, Trash2 } from 'lucide-react'
import type { DemoBoxItem } from '../mock/boxContents'

interface Props {
  item: DemoBoxItem
  onEdit: () => void
  onRemove: () => void
}

export default function BoxItemRow({ item, onEdit, onRemove }: Props) {
  return (
    <li className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-cream px-5 py-4">
      <div>
        <p className="font-bold">{item.name}</p>
        <p className="mt-1 text-sm text-navy/65">الكمية: {item.quantity}</p>
        {item.notes && <p className="mt-1 text-sm text-navy/65">ملاحظة: {item.notes}</p>}
      </div>
      <div className="flex gap-2">
        <button type="button" className="btn-light gap-2 px-3 py-2" onClick={onEdit} aria-label={`تعديل ${item.name}`}>
          <Pencil size={16} aria-hidden="true" /> تعديل
        </button>
        <button type="button" className="btn-light gap-2 px-3 py-2 text-coral" onClick={onRemove} aria-label={`حذف ${item.name}`}>
          <Trash2 size={16} aria-hidden="true" /> حذف
        </button>
      </div>
    </li>
  )
}
