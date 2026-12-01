
import { useCallback, useEffect, useRef, useState } from 'react'

export default function MovingScrollBoxes() {
  const trackRef = useRef<HTMLDivElement>(null)
  const truckRef = useRef<HTMLDivElement>(null)

  const [progress, setProgress] = useState(0)
  const [travelDistance, setTravelDistance] = useState(0)

  // تحريك الصفحة حسب مكان الشاحنة
  const moveToPosition = useCallback((clientY: number) => {
    const track = trackRef.current
    const truck = truckRef.current

    if (!track || !truck) return

    const rect = track.getBoundingClientRect()
    const truckHeight = truck.offsetHeight

    const distance = Math.max(0, rect.height - truckHeight)

    const position = Math.max(
      0,
      Math.min(
        distance,
        clientY - rect.top - truckHeight / 2
      )
    )

    const percentage = distance > 0 ? position / distance : 0

    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight

    // إلغاء السموث أثناء السحب حتى تستجيب الشاحنة مباشرة
    window.scrollTo({
      top: percentage * maxScroll,
      behavior: 'instant',
    })
  }, [])

  // تحديث مكان الشاحنة حسب السكرول
  useEffect(() => {
    let frameId = 0

    const updateProgress = () => {
      cancelAnimationFrame(frameId)

      frameId = requestAnimationFrame(() => {
        const scrollHeight =
          document.documentElement.scrollHeight - window.innerHeight

        const currentProgress =
          scrollHeight > 0 ? window.scrollY / scrollHeight : 0

        setProgress(
          Math.min(1, Math.max(0, currentProgress))
        )

        const trackHeight = trackRef.current?.clientHeight ?? 0
        const truckHeight = truckRef.current?.offsetHeight ?? 0

        setTravelDistance(
          Math.max(0, trackHeight - truckHeight)
        )
      })
    }

    updateProgress()

    window.addEventListener('scroll', updateProgress, {
      passive: true,
    })

    window.addEventListener('resize', updateProgress)

    const resizeObserver = new ResizeObserver(updateProgress)

    resizeObserver.observe(document.documentElement)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
      resizeObserver.disconnect()
    }
  }, [])

  return (
    <aside
      className="moving-scroll-road"
      aria-label="Page scroll control"
    >
      <div
        ref={trackRef}
        className="moving-scroll-road__track"
        onPointerDown={(event) => {
          // يسمح بالنقر على الطريق لتحريك الشاحنة أيضاً
          if (event.target === event.currentTarget) {
            moveToPosition(event.clientY)
          }
        }}
      >
        <div className="moving-scroll-road__center-line" />

        <div
          ref={truckRef}
          className="moving-scroll-road__truck"
          style={{
            top: `${progress * travelDistance}px`,
          }}
          onPointerDown={(event) => {
            event.preventDefault()
            event.stopPropagation()

            event.currentTarget.setPointerCapture(
              event.pointerId
            )

            moveToPosition(event.clientY)
          }}
          onPointerMove={(event) => {
            if (
              event.currentTarget.hasPointerCapture(
                event.pointerId
              )
            ) {
              moveToPosition(event.clientY)
            }
          }}
          onPointerUp={(event) => {
            if (
              event.currentTarget.hasPointerCapture(
                event.pointerId
              )
            ) {
              event.currentTarget.releasePointerCapture(
                event.pointerId
              )
            }
          }}
          onPointerCancel={(event) => {
            if (
              event.currentTarget.hasPointerCapture(
                event.pointerId
              )
            ) {
              event.currentTarget.releasePointerCapture(
                event.pointerId
              )
            }
          }}
        >
       
<svg
  className="moving-scroll-road__truck-svg"
  viewBox="0 0 100 72"
  xmlns="http://www.w3.org/2000/svg"
  aria-hidden="true"
>
  {/* Truck body */}
  <rect x="5" y="22" width="58" height="35" rx="5" fill="#ed503b" />

  {/* Cabin */}
  <path
    d="M63 32 H79 L94 44 V57 H63 Z"
    fill="#f4a261"
  />

  {/* Window */}
  <path
    d="M68 36 H77 L87 45 H68 Z"
    fill="#d9f0f2"
  />

  {/* Boxes */}
  <rect x="12" y="8" width="19" height="17" rx="2" fill="#d9a066" stroke="#8b5e3c" strokeWidth="1.5" />
  <path d="M21.5 8 V25 M12 14 L21.5 18 L31 14" fill="none" stroke="#8b5e3c" strokeWidth="1.3" />

  <rect x="34" y="12" width="21" height="13" rx="2" fill="#c98b52" stroke="#8b5e3c" strokeWidth="1.5" />
  <path d="M44.5 12 V25 M34 17 L44.5 20 L55 17" fill="none" stroke="#8b5e3c" strokeWidth="1.3" />

  {/* Wheels */}
  <circle cx="24" cy="58" r="8" fill="#263b49" />
  <circle cx="24" cy="58" r="3.5" fill="#f7f4ef" />

  <circle cx="78" cy="58" r="8" fill="#263b49" />
  <circle cx="78" cy="58" r="3.5" fill="#f7f4ef" />
</svg>

        </div>
      </div>
    </aside>
  )
}
