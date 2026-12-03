import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { getErrorMessage } from '../../../shared/services/axiosError'
import { useBookingStore } from '../../../app/store/useBookingStore'
import { useAuthStore } from '../../../app/store/useAuthStore'
import { useAuth } from '../../auth/hooks/useAuth'
import { createInitialData } from '../../booking/utils/bookingDefaults'
import type { ServiceId, StepId } from '../../booking/types/booking.types'
import { fetchDraft, restartDraft, startDraft, updateDraft } from '../api/ordersApi'
import type { DraftDetails, DraftRequirements, OrderSummary } from '../types/order.types'
import { buildDraftPatch, saveAddressDraft } from '../utils/draftPatch'
import { bookingDataFromDraft, confirmedStepsFor } from '../utils/draftBooking'

type SessionState = 'checking' | 'unauthenticated' | 'existing' | 'ready' | 'error'

function messageFor(reason: unknown) {
  if (
    axios.isAxiosError(reason) &&
    reason.response?.status === 404 &&
    reason.config?.url?.includes('/v1/orders')
  ) {
    return 'تعذّر الوصول إلى طلب Orders في الخادم (404). قد تكون مسارات Orders غير مفعّلة، أو أن الخدمة/المسودة غير موجودة؛ تحقق من نشر المسار والخدمة المختارة.'
  }
  return reason instanceof Error && !('response' in reason)
    ? reason.message
    : getErrorMessage(reason)
}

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

        const result = await startDraft(serviceId)
        if (!active) return
        setCurrentOrder(result.order)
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
          setError(messageFor(reason))
          setState('error')
        }
      }
    }
    void initialize()
    return () => { active = false }
  }, [authReady, draftId, loadIntoBooking, reset, service, serviceId, setCurrentOrder, setService, token, attempt])

  const resume = useCallback(async () => {
    const current = orderRef.current
    if (!current) return
    setIsSaving(true)
    setError(null)
    setWarning(null)
    try {
      const details = await fetchDraft(current.id)
      if (details.serviceId !== serviceId) throw new Error('هذه المسودة لا تخص الخدمة المحددة.')
      loadIntoBooking(details)
    } catch (reason) {
      setError(messageFor(reason))
    } finally {
      setIsSaving(false)
    }
  }, [loadIntoBooking, serviceId])

  const restart = useCallback(async () => {
    const current = orderRef.current
    if (!current) return
    setIsSaving(true)
    setError(null)
    try {
      const replacement = await restartDraft(current.id, current.version)
      reset()
      setService(service)
      setCurrentOrder(replacement)
      setRequirements(null)
      setState('ready')
    } catch (reason) {
      setError(messageFor(reason))
    } finally {
      setIsSaving(false)
    }
  }, [reset, service, setCurrentOrder, setService])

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
      if (service === 'furniture' && step === 'sizeMode' && data.sizeMode === 'expert') {
        setWarning('سيُحفظ طلب المعاينة، لكن مواصفة Orders الحالية لا تدعم حفظ موعد المعاينة نفسه.')
      }
      const response = await updateDraft(current.id, { ...patch, expectedVersion: current.version })
      setCurrentOrder(response.order)
      setRequirements(response.requirements)
      return response
    } catch (reason) {
      const message = messageFor(reason)
      setError(message)
      throw new Error(message)
    } finally {
      setIsSaving(false)
    }
  }, [service, setCurrentOrder])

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
