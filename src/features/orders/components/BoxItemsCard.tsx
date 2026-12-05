import { useState, type FormEvent } from 'react'
import BoxItemRow from './BoxItemRow'
import type { DemoBox, DemoBoxItem } from '../mock/boxContents'

type NewDemoBoxItem = Omit<DemoBoxItem, 'id'>

interface Props {
  box: DemoBox
  onAdd: (item: NewDemoBoxItem) => void
  onUpdate: (item: DemoBoxItem) => void
  onRemove: (itemId: string) => void
}

export default function BoxItemsCard({ box, onAdd, onUpdate, onRemove }: Props) {
  const [adding, setAdding] = useState(false)
  const [editingItem, setEditingItem] = useState<DemoBoxItem | null>(null)
  const isPacked = box.items.length > 0

  const saveItem = (item: NewDemoBoxItem) => {
    if (editingItem) onUpdate({ ...editingItem, ...item })
    else onAdd(item)
    setAdding(false)
    setEditingItem(null)
  }

  return (
    <section className="card" aria-labelledby="box-content-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="box-content-title" className="text-2xl font-extrabold">الصندوق #{box.number}</h2>
          <p className="mt-1 text-sm text-navy/65">{box.location} · طلب {box.orderNumber}</p>
        </div>
        <span className={`rounded-full px-4 py-1.5 text-sm font-bold ${isPacked ? 'bg-teal/25 text-navy' : 'bg-sand text-navy'}`}>
          {isPacked ? 'تمت التعبئة' : 'فارغ'}
        </span>
      </div>
      <p className="mt-4 rounded-xl bg-cream px-4 py-3 text-sm" dir="ltr">
        <span className="font-bold">Barcode:</span> {box.barcode}
      </p>

      {isPacked ? (
        <ul className="mt-4 space-y-2">
          {box.items.map((item) => (
            <BoxItemRow
              key={item.id}
              item={item}
              onEdit={() => { setEditingItem(item); setAdding(false) }}
              onRemove={() => {
                onRemove(item.id)
                if (editingItem?.id === item.id) setEditingItem(null)
              }}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-5 rounded-2xl bg-cream p-5 text-sm text-navy/65">لا توجد أغراض محفوظة في هذا الصندوق بعد.</p>
      )}

      {!adding && !editingItem && (
        <button type="button" className="btn-coral mt-5" onClick={() => setAdding(true)}>
          {isPacked ? 'إضافة غرض' : 'إضافة الأغراض'}
        </button>
      )}

      {(adding || editingItem) && (
        <BoxItemForm
          key={editingItem?.id ?? 'new-item'}
          initialItem={editingItem}
          onCancel={() => { setAdding(false); setEditingItem(null) }}
          onSave={saveItem}
        />
      )}

      <p className="mt-4 text-xs text-navy/55">التغييرات تحفظ محليًا في هذا المتصفح.</p>
    </section>
  )
}

function BoxItemForm({
  initialItem,
  onCancel,
  onSave,
}: {
  initialItem: DemoBoxItem | null
  onCancel: () => void
  onSave: (item: NewDemoBoxItem) => void
}) {
  const [name, setName] = useState(initialItem?.name ?? '')
  const [quantity, setQuantity] = useState(String(initialItem?.quantity ?? 1))
  const [notes, setNotes] = useState(initialItem?.notes ?? '')
  const [error, setError] = useState<string | null>(null)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsedQuantity = Number(quantity)
    if (!name.trim()) {
      setError('اكتب اسم الغرض.')
      return
    }
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      setError('أدخل كمية صحيحة أكبر من صفر.')
      return
    }
    onSave({ name: name.trim(), quantity: parsedQuantity, notes: notes.trim() })
  }

  return (
    <form className="mt-5 rounded-2xl bg-cream p-5" onSubmit={submit}>
      <h3 className="font-extrabold">{initialItem ? 'تعديل الغرض' : 'إضافة غرض'}</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-bold" htmlFor="box-item-name">
          اسم الغرض
          <input id="box-item-name" className="field mt-2" value={name} onChange={(event) => setName(event.target.value)} required autoFocus />
        </label>
        <label className="block text-sm font-bold" htmlFor="box-item-quantity">
          الكمية
          <input id="box-item-quantity" className="field mt-2" type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} required />
        </label>
        <label className="block text-sm font-bold sm:col-span-2" htmlFor="box-item-notes">
          ملاحظات (اختياري)
          <textarea id="box-item-notes" className="field mt-2 min-h-20" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={300} />
        </label>
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-bold text-coral">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="submit" className="btn-coral">{initialItem ? 'حفظ التعديلات' : 'حفظ الغرض'}</button>
        <button type="button" className="btn-light" onClick={onCancel}>إلغاء</button>
      </div>
    </form>
  )
}
