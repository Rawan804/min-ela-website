export type OrderTab = 'current' | 'past'
export interface Order { id: string; status: string; service: string; from: string; to: string; date: string; currentStage: number }
export interface BoxItem { id: number; name: string }
