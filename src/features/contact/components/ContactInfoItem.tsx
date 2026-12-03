import type { ContactInfoEntry } from '../types/contact.types'

export default function ContactInfoItem({ entry }: { entry: ContactInfoEntry }) {
  const Icon = entry.icon

  return (
    <li className="contact-info-item">
      <span className="contact-info-icon" aria-hidden="true">
        <Icon size={20} strokeWidth={1.75} />
      </span>
      <div className="contact-info-text">
        <span className="contact-info-label">{entry.label}</span>
        <span className="contact-info-value" dir={entry.ltr ? 'ltr' : undefined}>
          {entry.value}
        </span>
      </div>
    </li>
  )
}
