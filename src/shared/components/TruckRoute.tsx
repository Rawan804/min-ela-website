import { motion, useReducedMotion } from 'framer-motion'
import { MapPin } from 'lucide-react'

const TRAVEL_SECONDS = 3

/** Pickup → delivery route with a small box truck; motion respects accessibility settings. */
export default function TruckRoute({ className = '' }: { className?: string }) {
  const reduceMotion = useReducedMotion()
  const viewport = { once: true, amount: 0.6 } as const

  return (
    <div className={`relative h-16 w-full ${className}`} aria-hidden="true">
      <motion.span
        className="absolute end-0 top-0 text-coral"
        initial={reduceMotion ? false : { scale: 0 }}
        whileInView={reduceMotion ? undefined : { scale: 1 }}
        viewport={viewport}
      >
        <MapPin />
      </motion.span>

      <motion.span
        className="absolute start-0 top-0 text-teal"
        initial={reduceMotion ? false : { scale: 0 }}
        whileInView={reduceMotion ? undefined : { scale: 1 }}
        viewport={viewport}
        transition={{ delay: TRAVEL_SECONDS }}
      >
        <MapPin />
      </motion.span>

      <motion.div
        className="absolute inset-x-6 bottom-4 origin-right border-t-2 border-dashed border-teal"
        initial={reduceMotion ? false : { scaleX: 0 }}
        whileInView={reduceMotion ? undefined : { scaleX: 1 }}
        viewport={viewport}
        transition={{ duration: TRAVEL_SECONDS, ease: 'easeInOut' }}
      />

      <motion.svg
        viewBox="0 0 52 28"
        className="absolute bottom-3 h-8"
        initial={reduceMotion ? { insetInlineStart: '2%' } : { insetInlineStart: '88%' }}
        whileInView={reduceMotion ? undefined : { insetInlineStart: '2%' }}
        viewport={viewport}
        transition={{ duration: TRAVEL_SECONDS, ease: 'easeInOut' }}
      >
        <path d="M14 8H8L0 14v6h14z" fill="#E94F37" />
        <rect x="14" y="18" width="36" height="3" fill="#182D40" />
        <rect x="17" y="10" width="13" height="8" rx="1" fill="#182D40" />
        <rect x="17" y="10" width="13" height="2.5" fill="#78C8D6" />
        <rect x="32" y="10" width="13" height="8" rx="1" fill="#182D40" />
        <rect x="32" y="10" width="13" height="2.5" fill="#E94F37" />
        <circle className="wheel" cx="8" cy="23" r="4" fill="#182D40" />
        <circle className="wheel" cx="40" cy="23" r="4" fill="#182D40" />
      </motion.svg>
    </div>
  )
}
