import type { CustomerTimelineEvent } from '../types/order.types'
import { formatDateTime, timelineEntries } from '../utils/orderLabels'

/** سجل أحداث الطلب كما يرسله الباك (ORDER_CREATED / STATUS_CHANGED / STORAGE_COMPLETED)، الأقدم أولاً. */
export default function OrderTimeline({ events }: { events: CustomerTimelineEvent[] }) {
  const entries = timelineEntries(events)
  return (
    <ol className="mt-4 space-y-3" aria-label="مراحل الطلب">
      {entries.map((entry, index) => {
        const isLast = index === entries.length - 1
        return (
          <li key={entry.key} className="flex items-start gap-3 rounded-2xl bg-cream p-3 text-sm" aria-current={isLast ? 'step' : undefined}>
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-bold ${isLast ? 'bg-teal' : 'bg-sand'}`} aria-hidden="true">{index + 1}</span>
            <div>
              <p className="font-bold">{entry.title}</p>
              {entry.detail && <p className="mt-0.5 text-navy/70">{entry.detail}</p>}
              <time className="mt-1 block text-xs text-navy/55" dateTime={entry.occurredAt}>{formatDateTime(entry.occurredAt)}</time>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
