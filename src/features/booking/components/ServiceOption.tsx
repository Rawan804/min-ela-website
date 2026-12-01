
import type { ServiceOptionData } from '../types/booking.types'
import { Check } from 'lucide-react'

interface Props {
  option: ServiceOptionData
  selected: boolean
  onSelect: () => void
}

export default function ServiceOption({
  option,
  selected,
  onSelect,
}: Props) {
  const Icon = option.icon
  const Visual = option.visual

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
    className={`
  service-option group relative grid min-h-[15rem]
  grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]
  items-center gap-3 rounded-2xl border-2 p-4
  text-start transition-all duration-200
  [direction:ltr]
  hover:-translate-y-0.5
  focus-visible:outline focus-visible:outline-2
  focus-visible:outline-offset-2 focus-visible:outline-navy
  sm:min-h-[16rem] sm:p-5
  ${
    selected
      ? 'border-navy bg-[#f7f6f2]'
      : 'border-[#e5e4e0] bg-white hover:border-navy/30'
  }
`}
    >
      {/* Selection Indicator */}
      <span
        aria-hidden="true"
        className="absolute left-4 top-4 z-10 grid size-7 place-items-center rounded-full border-2 border-[#dededb] bg-white"
      >
        {selected && (
          <span className="grid size-full place-items-center rounded-full bg-navy text-white">
            <Check size={17} strokeWidth={2.5} />
          </span>
        )}
      </span>

      {/* Service Icon */}
      <span
        aria-hidden="true"
        className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-xl bg-[#f2eee6] text-navy"
      >
        <Icon size={23} strokeWidth={1.8} />
      </span>

      {/* Image - Left Side */}
      <span
        aria-hidden="true"
        className="col-start-1 row-start-1 flex h-full min-h-40 items-center justify-center overflow-hidden"
      >
        {option.image ? (
          <img
            src={option.image}
            alt=""
            className="block h-full max-h-100 w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <Visual
            size={100}
            strokeWidth={2}
            className="text-[#ad9c84]"
          />
        )}
      </span>

      {/* Content - Right Side */}
   <span className="col-start-2 row-start-1 flex h-full w-full flex-col items-end justify-center gap-2 pt-12 text-right [direction:rtl]">
  <span className="w-full text-base font-extrabold leading-snug text-navy sm:text-lg">
    {option.title}
  </span>

  <span className="w-full text-xs leading-6 text-navy/75 sm:text-sm">
    {option.description}
  </span>

  <span className="mt-1 w-full text-xs font-bold leading-5 text-navy sm:text-sm">
    {option.note}
  </span>
</span>
    </button>
  )
}
