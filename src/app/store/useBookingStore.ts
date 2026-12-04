import { create } from 'zustand'
import type { BookingData, BoxCountMode, BoxSchedule, BookingLocation, QuoteState, ServiceId } from '../../features/booking/types/booking.types'
import { createInitialData } from '../../features/booking/utils/bookingDefaults'

interface BookingState {
  service: ServiceId
  /** Compatibility state for the retired /details form; active booking routes use `data`. */
  boxCount: number
  boxCountMode: BoxCountMode
  boxSchedule: BoxSchedule
  temporaryStorageRequested: boolean
  origin: BookingLocation | null
  destination: BookingLocation | null
  data: BookingData
  /** `${service}:${stepId}` → the user pressed "continue" on that step. Validity is re-checked live. */
  confirmed: Record<string, boolean>
  quote: QuoteState
  setService: (service: ServiceId) => void
  setBoxCount: (count: number) => void
  setBoxCountMode: (mode: BoxCountMode) => void
  setBoxSchedule: (schedule: BoxSchedule) => void
  setTemporaryStorageRequested: (requested: boolean) => void
  setOrigin: (location: BookingLocation | null) => void
  setDestination: (location: BookingLocation | null) => void
  /** Merge a patch into the user's data. Any edit invalidates a shown quote (server would mark it stale). */
  update: (patch: Partial<BookingData>) => void
  hydrateDraft: (service: ServiceId, data: BookingData, confirmed: Record<string, boolean>) => void
  confirmStep: (service: ServiceId, stepId: string) => void
  setQuote: (quote: QuoteState) => void
  reset: () => void
}

export const useBookingStore = create<BookingState>((set) => ({
  service: 'boxes',
  boxCount: 0,
  boxCountMode: 'manual',
  boxSchedule: { deliveryDate: '', deliveryTime: '', returnDate: '', returnTime: '' },
  temporaryStorageRequested: false,
  origin: null,
  destination: null,
  data: createInitialData(),
  confirmed: {},
  quote: { status: 'idle' },
  setService: (service) => set({ service }),
  setBoxCount: (boxCount) => set({ boxCount }),
  setBoxCountMode: (boxCountMode) => set({ boxCountMode }),
  setBoxSchedule: (boxSchedule) => set({ boxSchedule }),
  setTemporaryStorageRequested: (temporaryStorageRequested) => set({ temporaryStorageRequested }),
  setOrigin: (origin) => set({ origin }),
  setDestination: (destination) => set({ destination }),
  update: (patch) => set((s) => ({ data: { ...s.data, ...patch }, quote: s.quote.status === 'idle' ? s.quote : { status: 'idle' } })),
  hydrateDraft: (service, data, confirmed) => set({ service, data, confirmed, quote: { status: 'idle' } }),
  confirmStep: (service, stepId) => set((s) => ({ confirmed: { ...s.confirmed, [`${service}:${stepId}`]: true } })),
  setQuote: (quote) => set({ quote }),
  reset: () => set({ data: createInitialData(), confirmed: {}, quote: { status: 'idle' } }),
}))
