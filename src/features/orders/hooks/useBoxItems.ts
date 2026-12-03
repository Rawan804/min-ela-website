import { useMemo, useState } from 'react'
import type { BoxItem } from '../types/order.types'
import { mockBoxItems } from '../mock/data'

/** Local demonstration data only; the Orders API contract has no box-content endpoint. */
export function useBoxItems() {
  const [data] = useState<BoxItem[]>(mockBoxItems)
  const [added, setAdded] = useState<BoxItem[]>([]); const [removedIds, setRemovedIds] = useState<number[]>([]); const [renamed, setRenamed] = useState<Record<number, string>>({})
  const items = useMemo(() => [...data, ...added].filter((i) => !removedIds.includes(i.id)).map((i) => ({ ...i, name: renamed[i.id] ?? i.name })), [data, added, removedIds, renamed])
  return {
    items, isLoading: false,
    addItem: (name: string) => { const clean = name.trim(); if (clean) setAdded((a) => [...a, { id: Date.now(), name: clean }]) },
    removeItem: (id: number) => setRemovedIds((ids) => [...ids, id]),
    renameItem: (id: number, name: string) => { const clean = name.trim(); if (clean) setRenamed((r) => ({ ...r, [id]: clean })) } }
}
