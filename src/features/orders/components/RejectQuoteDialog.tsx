import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'

interface Props {
  open: boolean
  busy: boolean
  error: string | null
  onConfirm: (reason?: string) => void
  onClose: () => void
}

const MAX_REASON = 500

/** تأكيد رفض العرض. السبب اختياري ولا يُرسل إن تُرك فارغاً. رفض العرض لا يلغي الطلب. */
export default function RejectQuoteDialog({ open, busy, error, onConfirm, onClose }: Props) {
  const [reason, setReason] = useState('')
  useEffect(() => { if (!open) setReason('') }, [open])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => {
          if (event.target === event.currentTarget && !busy) onClose()
        }}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="reject-quote-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl" dir="rtl" initial={{ y: 12, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 8, opacity: 0 }}>
            <h2 id="reject-quote-title" className="text-xl font-extrabold">رفض عرض السعر؟</h2>
            <p className="mt-3 text-navy/65">رفض العرض لا يلغي طلبك ولا يؤكد أي حجز؛ يتغيّر وضع هذا العرض فقط.</p>
            <label htmlFor="reject-quote-reason" className="mt-4 block text-sm font-bold">سبب الرفض (اختياري)</label>
            <textarea id="reject-quote-reason" className="mt-1 w-full rounded-2xl border border-navy/15 bg-white p-3 text-sm" rows={3} maxLength={MAX_REASON} value={reason} disabled={busy} onChange={(event) => setReason(event.target.value)} />
            {error && <p role="alert" className="mt-3 text-sm text-coral">{error}</p>}
            <div className="mt-6 flex gap-3">
              <button type="button" className="btn-coral" disabled={busy} onClick={() => onConfirm(reason.trim() || undefined)}>{busy ? 'جارٍ الرفض…' : 'تأكيد الرفض'}</button>
              <button type="button" className="btn-light" disabled={busy} onClick={onClose}>إلغاء</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
