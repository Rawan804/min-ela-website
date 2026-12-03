import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus } from 'lucide-react'
import { StaggerItem } from '../../../shared/components/Reveal'
import type { FaqEntry } from '../types/about.types'

interface FaqItemProps {
  entry: FaqEntry
  isOpen: boolean
  onToggle: (id: string) => void
}

export default function FaqItem({ entry, isOpen, onToggle }: FaqItemProps) {
  const buttonId = `faq-question-${entry.id}`
  const panelId = `faq-answer-${entry.id}`
  const Icon = isOpen ? Minus : Plus

  return (
    <StaggerItem className={`faq-item ${isOpen ? 'faq-item-open' : ''}`}>
      <h2>
        <button
          type="button"
          id={buttonId}
          className="faq-trigger"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => onToggle(entry.id)}
        >
          <span className="faq-question">{entry.question}</span>
          <span className="faq-icon" aria-hidden="true">
            <Icon size={18} strokeWidth={2.25} />
          </span>
        </button>
      </h2>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            className="faq-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <p className="faq-answer">{entry.answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </StaggerItem>
  )
}
