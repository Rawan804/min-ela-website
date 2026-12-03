import ContactForm from '../components/ContactForm'
import ContactInfoPanel from '../components/ContactInfoPanel'
import '../contact.css'

export default function ContactPage() {
  return (
    <div className="contact-page" dir="rtl">
      <div className="contact-container">
        <div className="contact-card">
          <ContactInfoPanel />
          <ContactForm />
        </div>
      </div>
    </div>
  )
}
