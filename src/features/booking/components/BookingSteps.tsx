import { BOOKING_STEPS } from '../constants'
export default function BookingSteps({ current = 0 }: { current?: number }) {
  return <ol className="page-block grid rounded-2xl bg-white sm:grid-cols-3">{BOOKING_STEPS.map((label, i) =>
    <li key={label} className={`flex items-center gap-3 px-5 py-2.5 text-sm sm:py-3.5 ${i === current ? 'font-bold' : 'text-navy/70'}`}>
      <span className={`grid h-9 w-9 place-items-center rounded-full ${i === current ? 'bg-navy text-white' : 'bg-sand'}`}>{i + 1}</span>{label}</li>)}</ol>
}
