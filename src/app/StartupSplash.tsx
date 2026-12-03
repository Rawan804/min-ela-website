import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { LottieSvg } from 'lottie-react'
import logoAnimation from '../assets/logo_animation.json'

export default function StartupSplash() {
  const [isVisible, setIsVisible] = useState(true)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (!prefersReducedMotion) return

    const timeoutId = window.setTimeout(() => setIsVisible(false), 700)
    return () => window.clearTimeout(timeoutId)
  }, [prefersReducedMotion])

  if (!isVisible) return null

  return (
    <div className="startup-splash" role="status" aria-label="شعار من إلى">
      {prefersReducedMotion ? (
        <img className="startup-splash__logo" src="/logo.jpg" alt="" />
      ) : (
        <LottieSvg
          src={logoAnimation}
          loop={false}
          autoplay
          subscriptions={{ complete: () => setIsVisible(false) }}
          className="startup-splash__animation"
          aria-hidden="true"
        />
      )}
    </div>
  )
}
