import { useMemo } from 'react'
import { useQueries, useQuery } from '@tanstack/react-query'
import { accountApi } from '../api/account.api'
import { toApiError } from '../api/apiError'
import type { OrderBundle } from '../types/account.types'
import { buildStats, defaultOrderId } from '../utils/orders'

export const accountKeys = {
  all: ['account'] as const,
  me: ['account', 'me'] as const,
  orders: ['account', 'orders'] as const,
  bundle: (orderId: string) => ['account', 'order', orderId] as const,
}

/** Everything one order needs on the dashboard (detail, offers, documents, deposit), loaded together. */
async function loadBundle(orderId: string): Promise<OrderBundle> {
  const [detail, quotes, invoices, receipts, deposit] = await Promise.all([
    accountApi.fetchOrderDetail(orderId), accountApi.fetchOrderQuotes(orderId),
    accountApi.fetchInvoices(orderId), accountApi.fetchReceipts(orderId), accountApi.fetchDeposit(orderId),
  ])
  return { detail, quotes, invoices, receipts, deposit }
}

/** Single source of truth for the page. Mutations invalidate `accountKeys.all`, so every view re-derives from server data. */
export function useAccountData() {
  const me = useQuery({ queryKey: accountKeys.me, queryFn: accountApi.fetchMe })
  const orders = useQuery({ queryKey: accountKeys.orders, queryFn: accountApi.fetchOrders })
  const bundleQueries = useQueries({
    queries: (orders.data ?? []).map((order) => ({ queryKey: accountKeys.bundle(order.id), queryFn: () => loadBundle(order.id) })),
  })

  const bundles = useMemo(
    () => bundleQueries.flatMap((q) => (q.data ? [q.data] : [])).sort((a, b) => b.detail.createdAt.localeCompare(a.detail.createdAt)),
    [bundleQueries],
  )
  const stats = useMemo(() => buildStats(bundles), [bundles])
  const rawError = me.error ?? orders.error ?? bundleQueries.find((q) => q.error)?.error ?? null
  const isLoading = me.isPending || orders.isPending || bundleQueries.some((q) => q.isPending)

  const refetch = () => { void me.refetch(); void orders.refetch(); bundleQueries.forEach((q) => void q.refetch()) }

  return {
    me: me.data, bundles, stats, isLoading, refetch,
    error: rawError ? toApiError(rawError) : null,
    isEmpty: !isLoading && !rawError && orders.data?.length === 0,
    defaultOrderId: defaultOrderId(bundles),
  }
}
