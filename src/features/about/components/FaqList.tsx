import { StaggerGroup } from '../../../shared/components/Reveal'
import { DEFAULT_OPEN_FAQ_ID, FAQ_ENTRIES } from '../constants'
import { useAccordion } from '../hooks/useAccordion'
import FaqItem from './FaqItem'

export default function FaqList() {
  const { openId, toggle } = useAccordion(DEFAULT_OPEN_FAQ_ID)

  return (
    // amount: 0 so a tall list on a short phone screen still reveals.
    <StaggerGroup gap={0.07} viewport={{ once: true, amount: 0 }} className="faq-list">
      {FAQ_ENTRIES.map((entry) => (
        <FaqItem key={entry.id} entry={entry} isOpen={openId === entry.id} onToggle={toggle} />
      ))}
    </StaggerGroup>
  )
}
