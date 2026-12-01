import { motion } from 'framer-motion'
export default function BoxStack() {
  const c = ['#78C8D6', '#E94F37', '#78C8D6']
  return <div className="flex flex-col items-center gap-1">{c.map((col, i) =>
    <motion.div key={i} initial={{ y: -20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: (2 - i) * 0.25 }}
      className="h-14 w-40 rounded-md border-t-8 bg-[#10202e]" style={{ borderColor: col }} />)}</div>
}
