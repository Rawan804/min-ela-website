import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchBoxItems } from '../api/ordersApi'
import type { BoxItem } from '../types/order.types'
/** Server list plus local edits (add / rename / remove) until a real endpoint exists. */
export function useBoxItems() {
  const { data = [], isLoading } = useQuery({ queryKey: ['box-items'], queryFn: fetchBoxItems })
  const [added, setAdded] = useState<BoxItem[]>([]); const [removedIds, setRemovedIds] = useState<number[]>([]); const [renamed, setRenamed] = useState<Record<number, string>>({})
  const items = useMemo(() => [...data, ...added].filter((i) => !removedIds.includes(i.id)).map((i) => ({ ...i, name: renamed[i.id] ?? i.name })), [data, added, removedIds, renamed])
  return {
    items, isLoading,
    addItem: (name: string) => { const clean = name.trim(); if (clean) setAdded((a) => [...a, { id: Date.now(), name: clean }]) },
    removeItem: (id: number) => setRemovedIds((ids) => [...ids, id]),
    renameItem: (id: number, name: string) => { const clean = name.trim(); if (clean) setRenamed((r) => ({ ...r, [id]: clean })) } }
}
