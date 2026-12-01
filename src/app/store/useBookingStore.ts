import { create } from 'zustand'
import type { BookingData, QuoteState, ServiceId } from '../../features/booking/types/booking.types'
import { createInitialData } from '../../features/booking/utils/bookingDefaults'

interface BookingState {
  service: ServiceId
  data: BookingData
  /** `${service}:${stepId}` → the user pressed "continue" on that step. Validity is re-checked live. */
  confirmed: Record<string, boolean>
  quote: QuoteState
  setService: (service: ServiceId) => void
  /** Merge a patch into the user's data. Any edit invalidates a shown quote (server would mark it stale). */
  update: (patch: Partial<BookingData>) => void
  confirmStep: (service: ServiceId, stepId: string) => void
  setQuote: (quote: QuoteState) => void
  reset: () => void
}

export const useBookingStore = create<BookingState>((set) => ({
  service: 'boxes',
  data: createInitialData(),
  confirmed: {},
  quote: { status: 'idle' },
  setService: (service) => set({ service }),
  update: (patch) => set((s) => ({ data: { ...s.data, ...patch }, quote: s.quote.status === 'idle' ? s.quote : { status: 'idle' } })),
  confirmStep: (service, stepId) => set((s) => ({ confirmed: { ...s.confirmed, [`${service}:${stepId}`]: true } })),
  setQuote: (quote) => set({ quote }),
  reset: () => set({ data: createInitialData(), confirmed: {}, quote: { status: 'idle' } }),
}))
