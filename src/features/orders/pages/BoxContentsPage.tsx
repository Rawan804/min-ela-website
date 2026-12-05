import { useState, type FormEvent } from 'react'
import { useBoxItems } from '../hooks/useBoxItems'
import BoxItemsCard from '../components/BoxItemsCard'
import BarcodeScannerDialog from '../components/BarcodeScannerDialog'
import PrivacyNotice from '../components/PrivacyNotice'

export default function BoxContentsPage() {
  const { boxes, addItem, updateItem, removeItem } = useBoxItems()
  const [activeBoxId, setActiveBoxId] = useState<string | null>(null)
  const [barcode, setBarcode] = useState('')
  const [scannerOpen, setScannerOpen] = useState(false)
  const [scanError, setScanError] = useState<string | null>(null)
  const [scanMessage, setScanMessage] = useState<string | null>(null)
  const activeBox = boxes.find((box) => box.id === activeBoxId)

  const openBox = (boxId: string) => {
    setActiveBoxId(boxId)
    setScanError(null)
    setScanMessage(null)
  }

  const openByCode = (value: string) => {
    const enteredBarcode = value.trim().toLocaleUpperCase()
    const box = boxes.find((item) => item.barcode.toLocaleUpperCase() === enteredBarcode)
    if (!box) {
      setScanMessage(null)
      setScanError('لم نعثر على صندوق بهذا الرمز. تحقق من الرمز وحاول مجددًا.')
      return false
    }
    setActiveBoxId(box.id)
    setBarcode(box.barcode)
    setScanError(null)
    setScanMessage(`تم فتح الصندوق #${box.number}.`)
    return true
  }

  const submitBarcode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!barcode.trim()) {
      setScanMessage(null)
      setScanError('أدخل رمز الصندوق.')
      return
    }
    openByCode(barcode)
  }

  return (
    <div className="page-shell" dir="rtl">
      <p className="page-crumbs">حسابي / صناديقي</p>
      <h1 className="page-title">صناديقي</h1>
      <p className="page-lead">امسح رمز الصندوق أو أدخله لعرض محتوياته وتحديثها.</p>

      <section className="card mt-6" aria-labelledby="box-scan-title">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id="box-scan-title" className="text-xl font-extrabold">افتح صندوقًا</h2>
            <p className="mt-2 text-sm text-navy/65">استخدم كاميرا جهازك لمسح QR أو الباركود، أو أدخل الرمز يدويًا.</p>
          </div>
          <button type="button" className="btn-coral" onClick={() => { setScanError(null); setScannerOpen(true) }}>مسح بالكاميرا</button>
        </div>
        <form className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={submitBarcode}>
          <label className="block text-sm font-bold" htmlFor="box-barcode">
            إدخال الرمز يدويًا
            <input id="box-barcode" className="field mt-2" value={barcode} onChange={(event) => setBarcode(event.target.value)} placeholder="ME-BOX-024-9F2A" dir="ltr" autoComplete="off" />
          </label>
          <button type="submit" className="btn-light self-end">فتح الصندوق</button>
        </form>
        {scanError && <p className="mt-3 text-sm font-bold text-coral" role="alert">{scanError}</p>}
        {scanMessage && <p className="mt-3 text-sm font-bold text-teal" role="status">{scanMessage}</p>}
      </section>

      <section className="mt-8" aria-labelledby="boxes-title">
        <div className="mb-4">
          <h2 id="boxes-title" className="text-xl font-extrabold">الصناديق المتاحة</h2>
          <p className="mt-1 text-sm text-navy/65">افتح الصندوق يدويًا إذا تعذّر مسح الرمز.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {boxes.map((box) => {
            const packed = box.items.length > 0
            return (
              <article key={box.id} className="card flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold">الصندوق #{box.number}</h3>
                    <p className="mt-1 text-sm text-navy/65">{box.location} · طلب {box.orderNumber}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${packed ? 'bg-teal/25 text-navy' : 'bg-sand text-navy'}`}>
                    {packed ? 'تمت التعبئة' : 'فارغ'}
                  </span>
                </div>
                <p className="mt-4 text-sm" dir="ltr"><span className="font-bold">Barcode:</span> {box.barcode}</p>
                <p className="mt-2 text-sm text-navy/65">{box.items.length} أغراض محفوظة</p>
                <div className="mt-5">
                  <button type="button" className="btn-light" onClick={() => openBox(box.id)}>فتح الصندوق</button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {activeBox && (
        <section className="mt-8 grid gap-5 lg:grid-cols-[1.9fr_1fr]" aria-label={`تفاصيل الصندوق ${activeBox.number}`}>
          <BoxItemsCard
            key={activeBox.id}
            box={activeBox}
            onAdd={(item) => addItem(activeBox.id, item)}
            onUpdate={(item) => updateItem(activeBox.id, item)}
            onRemove={(itemId) => removeItem(activeBox.id, itemId)}
          />
          <PrivacyNotice />
        </section>
      )}
      <p role="note" className="mt-6 rounded-2xl bg-cream p-4 text-sm text-navy/65">
        المسح بالكاميرا حقيقي، لكن الصناديق ومحتوياتها بيانات محلية محفوظة في هذا المتصفح؛ لا تتصل ببيانات الطلب أو بالـBackend.
      </p>
      {scannerOpen && <BarcodeScannerDialog onClose={() => setScannerOpen(false)} onCodeDetected={openByCode} />}
    </div>
  )
}
