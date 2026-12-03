import { Link } from 'react-router-dom'
import { Reveal } from '../../../shared/components/Reveal'

export default function ContactCta() {
  return (
    <Reveal className="about-cta">
      <div>
        <h2 className="about-cta-title">هل لديك سؤال آخر؟</h2>
        <p className="about-cta-text">نحن هنا لمساعدتك في كل خطوة.</p>
      </div>
      {/* No contact page exists yet; same target as the footer's contact link. */}
      <Link to="/book" className="about-cta-button">تواصل معنا</Link>
    </Reveal>
  )
}
