import type { Variants } from 'framer-motion'
/** Shared motion presets: reuse these instead of writing animation configs inline. */
export const fadeUp = (delay = 0): Variants => ({
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut', delay } } })
export const stagger = (gap = 0.12, start = 0): Variants => ({ hidden: {}, visible: { transition: { staggerChildren: gap, delayChildren: start } } })
export const viewportOnce = { once: true, amount: 0.15 } as const
export const cardHover = { y: -6 } as const
