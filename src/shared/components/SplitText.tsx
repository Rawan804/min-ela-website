import { motion } from 'framer-motion'
interface Props { text: string; className?: string; delay?: number }
/** Reveals a heading word by word (never letter by letter, so Arabic letters stay joined). */
export default function SplitText({ text, className = '', delay = 0 }: Props) {
  return <span className={className} aria-label={text}>{text.split(' ').map((word, i) =>
    <span key={i} aria-hidden className="me-[0.3em] inline-block overflow-hidden py-1 align-bottom">
      <motion.span className="inline-block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: delay + i * 0.12 }}>{word}</motion.span></span>)}</span>
}
