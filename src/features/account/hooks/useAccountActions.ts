import { useMutation, useQueryClient } from '@tanstack/react-query'
import { accountApi } from '../api/account.api'
import { isConflict } from '../api/apiError'
import type { AccountQuote, OrderDetail, Window } from '../types/account.types'
import { accountKeys } from './useAccountData'
import { useFeedback } from './useFeedback'

/**
 * All account commands in one place. Every command: sends the order `version` the user was looking at,
 * refetches server state on success (and on 409 conflicts), and reports success through the shared toast.
 * Components call these `*Async` functions and show failures inline in their dialogs.
 */
export function useAccountActions() {
  const client = useQueryClient()
  const feedback = useFeedback()
  const refresh = () => client.invalidateQueries({ queryKey: accountKeys.all })
  const onError = (e: unknown) => { if (isConflict(e)) void refresh() }

  const accept = useMutation({
    mutationFn: ({ order, quote, idempotencyKey }: { order: OrderDetail; quote: AccountQuote; idempotencyKey: string }) =>
      accountApi.acceptQuote(order.id, quote, { expectedVersion: order.version, requestHash: quote.requestHash, consent: true }, idempotencyKey),
    onSuccess: async () => { await refresh(); feedback.success('تم قبول العرض وتأكيد طلبك.') },
    onError,
  })

  const reject = useMutation({
    mutationFn: ({ order, quote, reason }: { order: OrderDetail; quote: AccountQuote; reason?: string }) =>
      accountApi.rejectQuote(order.id, quote.id, { expectedVersion: order.version, ...(reason ? { reason } : {}) }),
    onSuccess: async (_data, { quote }) => { await refresh(); feedback.success(quote.relation === 'ALTERNATIVE' ? 'تم رفض العرض البديل.' : 'تم رفض العرض. طلبك لا يزال نشطاً.') },
    onError,
  })

  const cancel = useMutation({
    mutationFn: ({ order, reason, idempotencyKey }: { order: OrderDetail; reason: string; idempotencyKey: string }) =>
      accountApi.cancelOrder(order.id, { expectedVersion: order.version, reason }, idempotencyKey),
    onSuccess: async () => { await refresh(); feedback.success('تم إلغاء الطلب.') },
    onError,
  })

  const reschedule = useMutation({
    mutationFn: ({ order, window }: { order: OrderDetail; window: Window }) =>
      accountApi.rescheduleAppointment(order.id, { expectedVersion: order.version, window }),
    onSuccess: async () => { await refresh(); feedback.success('تم إرسال موعد المعاينة الجديد.') },
    onError,
  })

  return {
    acceptAsync: accept.mutateAsync, rejectAsync: reject.mutateAsync, cancelAsync: cancel.mutateAsync, rescheduleAsync: reschedule.mutateAsync,
    isAccepting: accept.isPending, isRejecting: reject.isPending, isCancelling: cancel.isPending, isRescheduling: reschedule.isPending,
  }
}
