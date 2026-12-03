import { Reveal } from '../../../shared/components/Reveal'
import BoxesIllustration from './BoxesIllustration'

export default function AboutIntro() {
  return (
    <header className="about-intro">
      <Reveal>
        <p className="about-eyebrow">من نحن</p>
        <h1 className="about-title">كل ما تحتاج معرفته قبل انتقالك</h1>
        <p className="about-lead">إجابات واضحة تساعدك على اتخاذ القرار والبدء بخطوتك القادمة بكل ثقة.</p>
      </Reveal>
      <BoxesIllustration />
    </header>
  )
}
