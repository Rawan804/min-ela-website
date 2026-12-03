import { Check, Plus } from 'lucide-react'
import { motion } from 'framer-motion'
import type { PackagePublic } from '../types/package.types'

interface Props { packages: PackagePublic[]; selectedId: string | null; onSelect: (pkg: PackagePublic) => void; featuredId?: string }

export default function PackageCards({ packages, selectedId, onSelect, featuredId }: Props) {
  // Until the customer picks one, a recommended package carries the red frame (default: the second card).
  const featured = selectedId === null ? (featuredId ?? packages[1]?.id ?? packages[0]?.id) : null
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" role="radiogroup" aria-label="الباقات">
      {packages.map((pkg) => {
        const selected = pkg.id === selectedId
        return (
          <motion.article
            key={pkg.id}
            animate={selected ? { scale: [1, 1.015, 1] } : { scale: 1 }}
            transition={{ duration: 0.25 }}
            className={`bk-package ${selected ? 'is-selected' : ''} ${pkg.id === featured ? 'is-featured' : ''}`}
          >
            <span className="bk-package__tag">{selected ? 'الباقة المختارة' : pkg.audienceLabel}</span>
            <h3 className="bk-package__name">{pkg.name}</h3>
            <p className="bk-package__rooms">{pkg.propertySummary}</p>
            <p className="bk-package__rental">{pkg.rentalSummary}</p>
            <hr className="bk-package__rule" />
            <h4 className="bk-package__head">يشمل الباقة</h4>
            <ul className="bk-package__list">
              {pkg.includes.length > 0
                ? pkg.includes.map((item) => (<li key={item}><Check size={14} aria-hidden="true" />{item}</li>))
                : <li>{pkg.description}</li>}
            </ul>
            {pkg.paidAddOns.length > 0 && <>
              <h4 className="bk-package__head">إضافات اختيارية مدفوعة</h4>
              <ul className="bk-package__list">
                {pkg.paidAddOns.map((item) => (<li key={item}><Plus size={14} aria-hidden="true" />{item}</li>))}
              </ul>
            </>}
            <h4 className="bk-package__head">{pkg.inspectionPolicy === 'REQUIRED' ? 'المعاينة مطلوبة للتسعير' : 'المعاينة اختيارية'}</h4>
            <button type="button" role="radio" aria-checked={selected} onClick={() => onSelect(pkg)} className={selected ? 'bk-btn-coral w-full' : 'bk-btn-navy w-full'}>
              {selected ? 'تم اختيار الباقة' : <>
                <span className="bk-package__button-label--desktop">اختر الباقة</span>
                <span className="bk-package__button-label--mobile">اختر هذه الباقة</span>
              </>}
            </button>
          </motion.article>
        )
      })}
    </div>
  )
}
