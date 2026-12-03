import AboutIntro from '../components/AboutIntro'
import ContactCta from '../components/ContactCta'
import FaqList from '../components/FaqList'

export default function AboutPage() {
  return (
    <div className="about-page">
      <div className="about-container">
        <div className="about-grid">
          <AboutIntro />
          <FaqList />
        </div>
        <ContactCta />
      </div>
    </div>
  )
}
