import { motion, useReducedMotion } from 'framer-motion'
import { pt } from './iso'

/** Map pin anchored to a world position; it bobs gently and casts a soft shadow on the ground. */
export default function LocationPin({ x, y, z, color, delay = 0 }: { x: number; y: number; z: number; color: string; delay?: number }) {
  const still = useReducedMotion()
  const [sx, sy] = pt(x, y, z)
  return (
    <g transform={`translate(${sx} ${sy})`}>
      <motion.g {...(still ? {} : { animate: { y: [0, -7, 0] }, transition: { duration: 2.6, delay, repeat: Infinity, ease: 'easeInOut' as const } })}>
        <path d="M0 0C-9-13-17-21-17-31a17 17 0 1 1 34 0C17-21 9-13 0 0Z" fill={color} />
        <circle cx={0} cy={-31} r={6.5} fill="#fff" />
      </motion.g>
      <ellipse cx={0} cy={3} rx={9} ry={3.4} fill="#000" opacity={0.18} />
    </g>
  )
}
