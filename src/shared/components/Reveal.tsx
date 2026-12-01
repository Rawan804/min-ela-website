import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion'
import { fadeUp, stagger, viewportOnce } from '../animations/variants'

interface RevealProps extends HTMLMotionProps<'div'> {
  delay?: number
}

/** Scroll reveal with a no-motion fallback for reduced-motion preferences. */
export function Reveal({ delay = 0, ...props }: RevealProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      variants={fadeUp(delay)}
      initial={reduceMotion ? false : 'hidden'}
      whileInView={reduceMotion ? undefined : 'visible'}
      viewport={viewportOnce}
      {...props}
    />
  )
}

/** Staggered reveal container; child order remains unchanged. */
export function StaggerGroup({ gap = 0.12, ...props }: HTMLMotionProps<'div'> & { gap?: number }) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      variants={stagger(gap)}
      initial={reduceMotion ? false : 'hidden'}
      whileInView={reduceMotion ? undefined : 'visible'}
      viewport={viewportOnce}
      {...props}
    />
  )
}

export function StaggerItem(props: HTMLMotionProps<'div'>) {
  const reduceMotion = useReducedMotion()
  return <motion.div variants={fadeUp()} initial={reduceMotion ? false : undefined} {...props} />
}
