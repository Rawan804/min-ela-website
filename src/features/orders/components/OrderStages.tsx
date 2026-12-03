import { ORDER_STAGES } from '../constants'
export default function OrderStages({ currentStage }: { currentStage: number }) {
  return <ol className="mt-3 grid gap-2 md:grid-cols-5 md:gap-3">{ORDER_STAGES.map((stage, i) =>
    <li key={stage} className="flex items-center gap-3 rounded-2xl bg-cream p-2.5 text-sm font-bold md:block md:p-3 md:text-center">
      <span className={`grid h-9 w-9 shrink-0 place-items-center md:mx-auto md:mb-2 rounded-full ${i === currentStage ? 'bg-teal' : 'bg-sand'}`}>{i + 1}</span>{stage}</li>)}</ol>
}
