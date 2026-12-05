import { useCallback, useEffect, useRef, useState } from 'react'
import { useBookingStore } from '../../../app/store/useBookingStore'
import { useAuthStore } from '../../../app/store/useAuthStore'
import { useAuth } from '../../auth/hooks/useAuth'
import { createInitialData } from '../../booking/utils/bookingDefaults'
import type { ServiceId, StepId } from '../../booking/types/booking.types'
import { fetchDraft, restartDraft, startDraft, updateDraft } from '../api/ordersApi'
import type { DraftDetails, DraftRequirements, OrderSummary } from '../types/order.types'
import { buildDraftPatch, saveAddressDraft } from '../utils/draftPatch'
import { bookingDataFromDraft, confirmedStepsFor } from '../utils/draftBooking'
import { clearGuestBooking, readGuestBooking, type GuestBookingSnapshot } from '../../booking/utils/guestBooking'
import { orderErrorInfo } from '../utils/orderErrors'

type SessionState = 'checking' | 'unauthenticated' | 'existing' | 'ready' | 'error'

function setSavedAddressId(key: 'boxDelivery' | 'boxReturn' | 'origin' | 'destination', addressId: string) {
  const store = useBookingStore.getState()
  const { data, update } = store
  if (key === 'boxDelivery') update({ boxAddresses: { ...data.boxAddresses, delivery: { ...data.boxAddresses.delivery, addressId } } })
  else if (key === 'boxReturn') update({ boxAddresses: { ...data.boxAddresses, return: { ...data.boxAddresses.return, addressId } } })
  else if (key === 'origin') update({ route: { ...data.route, origin: { ...data.route.origin, addressId } } })
  else update({ route: { ...data.route, destination: { ...data.route.destination, addressId } } })
}

function summaryFromDetails(details: DraftDetails): OrderSummary {
  const { id, orderNumber, serviceId, packageId, status, version, createdAt, updatedAt } = details
  return { id, orderNumber, serviceId, packageId, status, version, createdAt, updatedAt }
}

async function persistGuestBooking(order: OrderSummary, snapshot: GuestBookingSnapshot) {
  const patch = await buildDraftPatch(snapshot.service, snapshot.data, order.packageId, async (address, label) => {
    if (address.addressId) return address.addressId
    const addressId = await saveAddressDraft(address, label)
    const key = label === 'استلام الصناديق' ? 'boxDelivery'
      : label === 'إرجاع الصناديق' ? 'boxReturn'
      : label === 'عنوان الانطلاق' ? 'origin'
      : 'destination'
    setSavedAddressId(key, addressId)
    return addressId
  })
  return updateDraft(order.id, { ...patch, expectedVersion: order.version })
}

export function useOrderDraftSession(serviceId: number | undefined, service: ServiceId, draftId?: string) {
  const token = useAuthStore((state) => state.token)
  const { isReady: authReady } = useAuth()
  const reset = useBookingStore((state) => state.reset)
  const setService = useBookingStore((state) => state.setService)
  const hydrateDraft = useBookingStore((state) => state.hydrateDraft)
  const [state, setState] = useState<SessionState>('checking')
  const [order, setOrder] = useState<OrderSummary | null>(null)
  const [requirements, setRequirements] = useState<DraftRequirements | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const orderRef = useRef<OrderSummary | null>(null)

  const setCurrentOrder = useCallback((next: OrderSummary) => {
    orderRef.current = next
    setOrder(next)
  }, [])

  const loadIntoBooking = useCallback((details: DraftDetails) => {
    hydrateDraft(service, bookingDataFromDraft(details), confirmedStepsFor(service))
    setCurrentOrder(summaryFromDetails(details))
    setRequirements(details.requirements)
    setState('ready')
  }, [hydrateDraft, service, setCurrentOrder])

  useEffect(() => {
    let active = true
    if (!token) {
      setState(authReady ? 'unauthenticated' : 'checking')
      return () => { active = false }
    }
    if (!serviceId) return () => { active = false }

    setState('checking')
    setError(null)
    const initialize = async () => {
      try {
        if (draftId) {
          const details = await fetchDraft(draftId)
          if (details.serviceId !== serviceId) throw new Error('هذه المسودة لا تخص الخدمة المحددة.')
          if (active) loadIntoBooking(details)
          return
        }

        const guestBooking = readGuestBooking(service)
        if (guestBooking) hydrateDraft(service, guestBooking.data, guestBooking.confirmed)
        const result = await startDraft(serviceId)
        if (!active) return
        if (guestBooking && result.created) {
          const response = await persistGuestBooking(result.order, guestBooking)
          if (!active) return
          setCurrentOrder(response.order)
          setRequirements(response.requirements)
          clearGuestBooking()
          setState('ready')
          return
        }
        setCurrentOrder(result.order)
        if (guestBooking) {
          setState('existing')
          return
        }
        if (result.created) {
          reset()
          setService(service)
          setRequirements(null)
          setState('ready')
        } else {
          setState('existing')
        }
      } catch (reason) {
        if (active) {
          setError(orderErrorInfo(reason, draftId ? 'load' : 'start').message)
          setState('error')
        }
      }
    }
    void initialize()
    return () => { active = false }
  }, [authReady, draftId, hydrateDraft, loadIntoBooking, reset, service, serviceId, setCurrentOrder, setService, token, attempt])

  const resume = useCallback(async () => {
    const current = orderRef.current
    if (!current) return
    setIsSaving(true)
    setError(null)
    setWarning(null)
    try {
      const details = await fetchDraft(current.id)
      if (details.serviceId !== serviceId) throw new Error('هذه المسودة لا تخص الخدمة المحددة.')
      if (readGuestBooking(service)) clearGuestBooking()
      loadIntoBooking(details)
    } catch (reason) {
      setError(orderErrorInfo(reason, 'load').message)
    } finally {
      setIsSaving(false)
    }
  }, [loadIntoBooking, service, serviceId])

  const restart = useCallback(async () => {
    const current = orderRef.current
    if (!current) return
    setIsSaving(true)
    setError(null)
    try {
      const guestBooking = readGuestBooking(service)
      const replacement = await restartDraft(current.id, current.version)
      if (guestBooking) {
        hydrateDraft(service, guestBooking.data, guestBooking.confirmed)
        const response = await persistGuestBooking(replacement, guestBooking)
        setCurrentOrder(response.order)
        setRequirements(response.requirements)
        clearGuestBooking()
        setState('ready')
      } else {
        reset()
        setService(service)
        setCurrentOrder(replacement)
        setRequirements(null)
        setState('ready')
      }
    } catch (reason) {
      setError(orderErrorInfo(reason, 'restart').message)
    } finally {
      setIsSaving(false)
    }
  }, [hydrateDraft, reset, service, setCurrentOrder, setService])

  const saveStep = useCallback(async (step: StepId) => {
    const current = orderRef.current
    if (!current) throw new Error('لم يتم إنشاء مسودة الطلب بعد.')
    setIsSaving(true)
    setError(null)
    setWarning(null)
    try {
      const data = useBookingStore.getState().data
      const patch = await buildDraftPatch(service, data, current.packageId, async (address, label) => {
        if (address.addressId) return address.addressId
        const addressId = await saveAddressDraft(address, label)
        const key = label === 'استلام الصناديق' ? 'boxDelivery'
          : label === 'إرجاع الصناديق' ? 'boxReturn'
          : label === 'عنوان الانطلاق' ? 'origin'
          : 'destination'
        setSavedAddressId(key, addressId)
        return addressId
      })
      const response = await updateDraft(current.id, { ...patch, expectedVersion: current.version })
      setCurrentOrder(response.order)
      setRequirements(response.requirements)
      return response
    } catch (reason) {
      const info = orderErrorInfo(reason, 'save')
      // تعارض نسخة أو مسودة تغيّرت: نحدّث من السيرفر أولاً ثم نعرض السبب
      if (info.action === 'refresh') await resume()
      setError(info.message)
      throw new Error(info.message)
    } finally {
      setIsSaving(false)
    }
  }, [resume, service, setCurrentOrder])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  return {
    state,
    order,
    requirements,
    error,
    warning,
    isSaving,
    resume,
    restart,
    saveStep,
    retry,
    clearError: () => setError(null),
  }
}

/** شكل قيمة الـ hook؛ تمرّره صفحة الحجز لخطوة المراجعة كي تطلب عرض السعر على نفس المسودة. */
export type DraftSession = ReturnType<typeof useOrderDraftSession>
