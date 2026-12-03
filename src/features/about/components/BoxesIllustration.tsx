import { motion, useReducedMotion } from 'framer-motion'

/** Top-left corner of each crate, in viewBox units (4x the Figma pixels). */
const CRATES = [
  { x: 374, y: 73, qrX: 222, order: 2 },
  { x: 102, y: 401, qrX: 110, order: 0 },
  { x: 646, y: 401, qrX: 110, order: 1 },
]

function Crate({ qrX }: { qrX: number }) {
  return (
    <>
      <rect x="17" y="40" width="497" height="249" rx="32" className="crate-body" />
      <rect x="0" y="0" width="531" height="57" rx="20" className="crate-lid" />
      <path d="M184 73H348" className="crate-handle" />
      <g transform={`translate(${qrX} 137)`}>
        <rect width="87" height="87" rx="10" className="crate-tag" />
        <path d="M16 15h23v23H16zM56 16h16v16H56zM16 55h16v16H16zM48 47h24v24H48z" className="crate-code" />
      </g>
    </>
  )
}

export default function BoxesIllustration() {
  const reduceMotion = useReducedMotion()

  return (
    <motion.svg
      viewBox="0 0 1280 840"
      className="about-boxes"
      aria-hidden="true"
      initial={reduceMotion ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.4 }}
    >
      <rect x="80" y="690" width="1121" height="40" rx="8" className="crate-pallet" />
      <path d="M160 730v42M640 730v42M1120 730v42" className="crate-pallet" />
      {CRATES.map(({ x, y, qrX, order }) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <motion.g
            variants={{ hidden: { opacity: 0, y: -60 }, visible: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 + order * 0.18 }}
          >
            <Crate qrX={qrX} />
          </motion.g>
        </g>
      ))}
    </motion.svg>
  )
}
