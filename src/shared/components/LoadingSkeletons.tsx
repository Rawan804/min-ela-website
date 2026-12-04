import type { CSSProperties } from 'react'

interface SkeletonBlockProps {
  className?: string
  style?: CSSProperties
}

export function SkeletonBlock({ className = '', style }: SkeletonBlockProps) {
  return <span aria-hidden="true" className={`minela-skeleton ${className}`} style={style} />
}

export function CardSkeleton({ lines = 3, className = '' }: { lines?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={`minela-card-skeleton ${className}`}>
      <SkeletonBlock className="minela-skeleton--heading" />
      {Array.from({ length: lines }, (_, index) => (
        <SkeletonBlock key={index} className={`minela-skeleton--line minela-skeleton--line-${index + 1}`} />
      ))}
    </div>
  )
}

export function SectionSkeleton({ cards = 2 }: { cards?: number }) {
  return (
    <section aria-hidden="true" className="minela-section-skeleton">
      <SkeletonBlock className="minela-skeleton--title" />
      <SkeletonBlock className="minela-skeleton--subtitle" />
      <div className="minela-section-skeleton__cards">
        {Array.from({ length: cards }, (_, index) => <CardSkeleton key={index} />)}
      </div>
    </section>
  )
}

export function PageSkeleton({ label = 'جارٍ تحميل المحتوى' }: { label?: string }) {
  return (
    <div className="minela-page-skeleton" role="status" aria-label={label} aria-live="polite">
      <SkeletonBlock className="minela-skeleton--crumb" />
      <SkeletonBlock className="minela-skeleton--title" />
      <SkeletonBlock className="minela-skeleton--subtitle" />
      <SectionSkeleton cards={2} />
    </div>
  )
}

export function MinElaLoader({ label = 'جارٍ التحميل' }: { label?: string }) {
  return (
    <div className="minela-loader" role="status" aria-label={label} aria-live="polite">
      <div className="minela-loader__road" aria-hidden="true">
        <svg className="minela-loader__truck" viewBox="0 0 128 72">
          <rect x="10" y="13" width="58" height="37" rx="4" fill="var(--site-navy)" />
          <path d="M17 13h18v18H17zM38 13h18v18H38zM17 34h18v13H17zM38 34h18v13H38z" fill="var(--site-teal)" />
          <path d="M68 27h25l18 17v6H68z" fill="var(--site-coral)" />
          <path d="M78 32v12h24l-12-12z" fill="var(--site-cream)" />
          <circle cx="34" cy="53" r="9" fill="var(--site-ink)" />
          <circle cx="34" cy="53" r="4" fill="var(--site-cream)" />
          <circle cx="94" cy="53" r="9" fill="var(--site-ink)" />
          <circle cx="94" cy="53" r="4" fill="var(--site-cream)" />
        </svg>
      </div>
      <span className="minela-loader__label">{label}</span>
    </div>
  )
}
