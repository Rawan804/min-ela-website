export interface DemoBoxItem {
  id: string
  name: string
  quantity: number
  notes: string
}

export interface DemoBox {
  id: string
  number: string
  barcode: string
  orderNumber: string
  location: string
  items: DemoBoxItem[]
}

export const demoBoxes: DemoBox[] = [
  {
    id: 'demo-box-024',
    number: '024',
    barcode: 'ME-BOX-024-9F2A',
    orderNumber: 'DEMO-ORD-1001',
    location: 'المطبخ',
    items: [],
  },
  {
    id: 'demo-box-025',
    number: '025',
    barcode: 'ME-BOX-025-3B7C',
    orderNumber: 'DEMO-ORD-1001',
    location: 'غرفة المعيشة',
    items: [
      { id: 'item-025-1', name: 'أطباق التقديم', quantity: 6, notes: 'ملفوفة بورق حماية' },
      { id: 'item-025-2', name: 'أكواب زجاجية', quantity: 8, notes: '' },
    ],
  },
  {
    id: 'demo-box-031',
    number: '031',
    barcode: 'ME-BOX-031-6D1E',
    orderNumber: 'DEMO-ORD-1002',
    location: 'غرفة النوم',
    items: [],
  },
  {
    id: 'demo-box-042',
    number: '042',
    barcode: 'ME-BOX-042-A814',
    orderNumber: 'DEMO-ORD-1003',
    location: 'المكتب',
    items: [
      { id: 'item-042-1', name: 'دفاتر العمل', quantity: 12, notes: 'ترتيب حسب التاريخ' },
      { id: 'item-042-2', name: 'لوحة المفاتيح', quantity: 1, notes: 'داخل غلاف أسود' },
    ],
  },
]
