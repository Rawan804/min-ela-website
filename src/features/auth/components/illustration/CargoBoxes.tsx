import { motion, useReducedMotion } from 'framer-motion'
import { Cuboid, FaceX, FaceY, type Shade } from './iso'

const KRAFT: Shade = { top: '#F6DDB0', left: '#E2B474', right: '#CB9857' }

function Box({ x, y, z = 0, w, d, h }: { x: number; y: number; z?: number; w: number; d: number; h: number }) {
  return (
    <Cuboid x={x} y={y} z={z} w={w} d={d} h={h} c={KRAFT} round={2}>
      <FaceY x={x} y={y + d} z={z}><rect x={w / 2 - 3} y={0} width={6} height={h} fill="#fff" opacity={0.42} /></FaceY>
      <FaceX x={x + w} y={y} z={z}><rect x={d * 0.62} y={h * 0.5} width={d * 0.26} height={h * 0.2} rx={1} fill="#173044" opacity={0.28} /></FaceX>
    </Cuboid>
  )
}

/** A floating stack of cartons next to the old home. Each carton bobs on its own rhythm. */
export default function CargoBoxes({ x, y }: { x: number; y: number }) {
  const still = useReducedMotion()
  const bob = (amplitude: number, duration: number, delay: number) => (still ? {} : {
    animate: { y: [0, -amplitude, 0] },
    transition: { duration, delay, repeat: Infinity, ease: 'easeInOut' as const },
  })
  return (
    <g>
      <motion.g {...bob(3, 4.2, 0)}><Box x={x} y={y} w={30} d={30} h={26} /></motion.g>
      <motion.g {...bob(5, 3.6, 0.5)}><Box x={x + 4} y={y + 4} z={26} w={20} d={20} h={17} /></motion.g>
      <motion.g {...bob(3.5, 4.8, 1.1)}><Box x={x + 2} y={y + 34} w={22} d={22} h={18} /></motion.g>
    </g>
  )
}
