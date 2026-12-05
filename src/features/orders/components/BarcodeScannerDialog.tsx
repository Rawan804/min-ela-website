import { useEffect, useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { BarcodeFormat, BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser'

interface Props {
  onClose: () => void
  onCodeDetected: (code: string) => boolean
}

function cameraErrorMessage(error: unknown) {
  const name = error instanceof DOMException ? error.name : ''
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') return 'لم يُسمح باستخدام الكاميرا. أدخل رمز الصندوق يدويًا.'
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return 'لم نعثر على كاميرا متاحة. أدخل رمز الصندوق يدويًا.'
  if (name === 'NotReadableError' || name === 'TrackStartError') return 'الكاميرا مستخدمة من تطبيق آخر. أغلقه أو أدخل الرمز يدويًا.'
  if (name === 'SecurityError') return 'يلزم فتح الموقع عبر اتصال آمن لاستخدام الكاميرا. يمكنك إدخال الرمز يدويًا.'
  return 'تعذر تشغيل الكاميرا. تحقق من الإذن أو أدخل الرمز يدويًا.'
}

export default function BarcodeScannerDialog({ onClose, onCodeDetected }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const onCloseRef = useRef(onClose)
  const onCodeDetectedRef = useRef(onCodeDetected)
  const [cameraMessage, setCameraMessage] = useState('جارٍ طلب إذن استخدام الكاميرا…')
  const [manualCode, setManualCode] = useState('')
  const [manualError, setManualError] = useState<string | null>(null)

  onCloseRef.current = onClose
  onCodeDetectedRef.current = onCodeDetected

  useEffect(() => {
    let active = true
    let controls: IScannerControls | undefined
    const video = videoRef.current

    const stopCamera = () => {
      active = false
      controls?.stop()
      if (video?.srcObject instanceof MediaStream) {
        video.srcObject.getTracks().forEach((track) => track.stop())
        video.srcObject = null
      }
    }

    if (!video || !navigator.mediaDevices?.getUserMedia) {
      setCameraMessage('هذا المتصفح لا يتيح الوصول إلى الكاميرا. أدخل الرمز يدويًا.')
      return stopCamera
    }

    const startTimer = window.setTimeout(() => {
      if (!active) return
      const reader = new BrowserMultiFormatReader()
      reader.possibleFormats = [
        BarcodeFormat.QR_CODE,
        BarcodeFormat.CODE_128,
        BarcodeFormat.CODE_39,
        BarcodeFormat.CODE_93,
        BarcodeFormat.EAN_8,
        BarcodeFormat.EAN_13,
        BarcodeFormat.ITF,
        BarcodeFormat.UPC_A,
        BarcodeFormat.UPC_E,
      ]
      void reader.decodeFromVideoDevice(undefined, video, (result) => {
        if (!active || !result) return
        const code = result.getText()
        if (onCodeDetectedRef.current(code)) {
          stopCamera()
          onCloseRef.current()
        } else {
          active = false
          controls?.stop()
          setCameraMessage('الرمز المقروء غير مرتبط بصندوق معروف. أدخله يدويًا أو أغلق الماسح وحاول مجددًا.')
          setManualError('لم نعثر على صندوق بهذا الرمز. تحقق منه وحاول مجددًا.')
        }
      }).then((scannerControls) => {
        controls = scannerControls
        if (active) setCameraMessage('وجّه الكاميرا نحو رمز QR أو الباركود.')
        else scannerControls.stop()
      }).catch((error: unknown) => {
        if (active) {
          const message = cameraErrorMessage(error)
          stopCamera()
          setCameraMessage(message)
        }
      })
    }, 0)

    return () => {
      window.clearTimeout(startTimer)
      stopCamera()
    }
  }, [])

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])

  const submitManualCode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!manualCode.trim()) {
      setManualError('أدخل رمز الصندوق.')
      return
    }
    if (onCodeDetectedRef.current(manualCode.trim())) {
      onCloseRef.current()
      return
    }
    setManualError('لم نعثر على صندوق بهذا الرمز. تحقق منه وحاول مجددًا.')
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/75 p-3 sm:p-6"
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}
    >
      <section
        className="max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
        role="dialog"
        aria-modal="true"
        aria-labelledby="box-scanner-title"
        dir="rtl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="box-scanner-title" className="text-xl font-extrabold">مسح رمز الصندوق</h2>
            <p className="mt-1 text-sm text-navy/65">ضع الرمز داخل الإطار، وثبّت الكاميرا حتى تتم قراءته.</p>
          </div>
          <button type="button" className="btn-light !p-2" onClick={onClose} aria-label="إغلاق الماسح">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="relative mt-5 overflow-hidden rounded-2xl bg-navy">
          <video ref={videoRef} className="aspect-video w-full object-cover" muted playsInline aria-label="عرض الكاميرا لمسح الرمز" />
          <div className="pointer-events-none absolute inset-[14%] rounded-2xl border-2 border-teal shadow-[0_0_0_999px_rgba(12,24,51,0.28)]" />
        </div>
        <p role="status" className="mt-3 text-sm text-navy/70">{cameraMessage}</p>

        <form className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={submitManualCode}>
          <label className="block text-sm font-bold" htmlFor="manual-box-code">
            أو أدخل الرمز يدويًا
            <input
              id="manual-box-code"
              className="field mt-2"
              value={manualCode}
              onChange={(event) => { setManualCode(event.target.value); setManualError(null) }}
              placeholder="ME-BOX-024-9F2A"
              dir="ltr"
              autoComplete="off"
            />
          </label>
          <button type="submit" className="btn-coral self-end">فتح الصندوق</button>
        </form>
        {manualError && <p role="alert" className="mt-3 text-sm font-bold text-coral">{manualError}</p>}
      </section>
    </div>
  )
}
