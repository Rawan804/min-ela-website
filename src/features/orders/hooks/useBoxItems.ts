import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DemoBox, DemoBoxItem } from '../mock/boxContents'
import { demoBoxes } from '../mock/boxContents'

type NewDemoBoxItem = Omit<DemoBoxItem, 'id'>

interface DemoBoxStore {
  boxes: DemoBox[]
  addItem: (boxId: string, item: NewDemoBoxItem) => void
  updateItem: (boxId: string, item: DemoBoxItem) => void
  removeItem: (boxId: string, itemId: string) => void
}

const useDemoBoxStore = create<DemoBoxStore>()(
  persist(
    (set) => ({
      boxes: demoBoxes,
      addItem: (boxId, item) => set((state) => ({
        boxes: state.boxes.map((box) => box.id === boxId
          ? { ...box, items: [...box.items, { ...item, id: crypto.randomUUID() }] }
          : box),
      })),
      updateItem: (boxId, updatedItem) => set((state) => ({
        boxes: state.boxes.map((box) => box.id === boxId
          ? { ...box, items: box.items.map((item) => item.id === updatedItem.id ? updatedItem : item) }
          : box),
      })),
      removeItem: (boxId, itemId) => set((state) => ({
        boxes: state.boxes.map((box) => box.id === boxId
          ? { ...box, items: box.items.filter((item) => item.id !== itemId) }
          : box),
      })),
    }),
    { name: 'min-ela-demo-box-contents-v1' },
  ),
)

/** Frontend-only demo state. It deliberately does not call the Orders API. */
export function useBoxItems() {
  return {
    boxes: useDemoBoxStore((state) => state.boxes),
    addItem: useDemoBoxStore((state) => state.addItem),
    updateItem: useDemoBoxStore((state) => state.updateItem),
    removeItem: useDemoBoxStore((state) => state.removeItem),
  }
}
