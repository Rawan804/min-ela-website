import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import CargoBoxes from './CargoBoxes'
import House, { type HousePalette } from './House'
import { Cuboid, Floor } from './iso'
import LocationPin from './LocationPin'
import RouteLine from './RouteLine'
import Truck from './Truck'

const OLD_HOME: HousePalette = {
  body: { top: '#EBDCC4', left: '#D8C2A0', right: '#C2A883' },
  roof: '#8C766B', roofCap: '#6E5B52', door: '#7A5A44',
}
const NEW_HOME: HousePalette = {
  body: { top: '#FFFFFF', left: '#E6EEEC', right: '#CFDCD9' },
  roof: '#F0785D', roofCap: '#D65F45', door: '#72CCD0',
}

/** Fades/rises into place; elements enter one after another. */
function Appear({ delay, children }: { delay: number; children: ReactNode }) {
  const still = useReducedMotion()
  return (
    <motion.g initial={{ opacity: 0, y: still ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay, ease: 'easeOut' }}>
      {children}
    </motion.g>
  )
}

/** The truck rolls a few units back and forth along the route direction (x axis). */
function Rolling({ children }: { children: ReactNode }) {
  const still = useReducedMotion()
  return (
    <motion.g {...(still ? {} : { animate: { x: [0, 7, 0], y: [0, 4, 0] }, transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' as const, delay: 2 } })}>
      {children}
    </motion.g>
  )
}

/**
 * Old home → truck → new home, joined by a dotted route. Every part is its own component so it can be
 * animated or restyled independently. Colours that depend on the theme come from CSS variables (auth.css).
 */
export default function MovingIllustration({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="40 60 560 420" role="img" aria-label="رحلة نقل من المنزل القديم إلى المنزل الجديد بالشاحنة" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="au-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--au-halo)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--au-halo)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={320} cy={270} rx={310} ry={210} fill="url(#au-halo)" />
      <g transform="translate(320 150)">
        <Appear delay={0}>
          <Cuboid x={0} y={0} z={-16} w={300} d={300} h={16} c={{ top: 'var(--au-g-top)', left: 'var(--au-g-left)', right: 'var(--au-g-right)' }} round={5}>
            <Floor x={0} y={0}><rect x={22} y={168} width={130} height={92} rx={14} fill="var(--au-lawn)" opacity={0.55} /></Floor>
            <Floor x={0} y={0}><rect x={168} y={20} width={110} height={118} rx={14} fill="var(--au-lawn)" opacity={0.55} /></Floor>
          </Cuboid>
        </Appear>
        <RouteLine />
        <Appear delay={0.35}><House x={164} y={22} w={96} d={92} h={60} roofH={36} palette={NEW_HOME} doorU={40} frontWindows={[9, 68]} sideWindows={[14, 62]} /></Appear>
        <Appear delay={0.15}><House x={12} y={162} w={92} d={88} h={58} roofH={34} palette={OLD_HOME} doorU={37} frontWindows={[8, 66]} sideWindows={[12, 58]} chimney /></Appear>
        <Appear delay={0.6}><Rolling><Truck x={88} y={118} /></Rolling></Appear>
        <Appear delay={0.8}><CargoBoxes x={112} y={186} /></Appear>
        <Appear delay={1.2}><LocationPin x={58} y={206} z={104} color="#72CCD0" /></Appear>
        <Appear delay={1.5}><LocationPin x={212} y={68} z={110} color="#F0785D" delay={0.8} /></Appear>
      </g>
    </svg>
  )
}
