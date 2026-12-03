import { Reveal } from '../../../shared/components/Reveal'
import { CONTACT_INFO } from '../constants'
import ContactInfoItem from './ContactInfoItem'
import CratesDecor from './CratesDecor'

export default function ContactInfoPanel() {
  return (
    <Reveal className="contact-info">
      <CratesDecor />
      <h1 className="contact-title">نحن هنا لمساعدتك في كل خطوة</h1>
      <p className="contact-lead">تواصل معنا مباشرة، وسنساعدك في اختيار الخدمة المناسبة لانتقالك.</p>
      <ul className="contact-info-list">
        {CONTACT_INFO.map((entry) => (
          <ContactInfoItem key={entry.id} entry={entry} />
        ))}
      </ul>
    </Reveal>
  )
}
