import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion'
import { useEffect } from 'react'
import { pt } from './iso'

type W = [number, number]
const at = ([x, y]: W) => pt(x, y, 0).map((n) => n.toFixed(1)).join(' ')
/** World-space cubic segments on the ground: old home door → around the truck → new home door. */
const SEGMENTS: Array<[W, W, W, W]> = [
  [[58, 275], [95, 296], [170, 290], [196, 230]],
  [[196, 230], [212, 194], [224, 156], [212, 126]],
]
const D = `M${at(SEGMENTS[0][0])}` + SEGMENTS.map(([, a, b, c]) => ` C${at(a)} ${at(b)} ${at(c)}`).join('')

/** Dotted route that draws itself: a thick mask reveals the dotted stroke progressively. */
export default function RouteLine({ delay = 0.9 }: { delay?: number }) {
  const still = useReducedMotion()
  const pathLength = useMotionValue(still ? 1 : 0)
  useEffect(() => {
    if (still) return
    const controls = animate(pathLength, 1, { duration: 2.2, delay, ease: 'easeInOut' })
    return () => controls.stop()
  }, [delay, pathLength, still])
  return (
    <g>
      <defs>
        <mask id="au-route-mask" maskUnits="userSpaceOnUse" x={-400} y={-100} width={800} height={600}>
          <motion.path d={D} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" style={{ pathLength }} />
        </mask>
      </defs>
      <path d={D} fill="none" stroke="var(--au-route)" strokeWidth={4.5} strokeLinecap="round" strokeDasharray="0.1 11" mask="url(#au-route-mask)" />
    </g>
  )
}
