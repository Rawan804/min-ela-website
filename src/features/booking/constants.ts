import { Box, Boxes, Home, House, PackagePlus, Sparkles, Sofa, Truck } from 'lucide-react'
import type { ServiceId, ServiceOptionData } from './types/booking.types'
import boxesImage from '../../shared/assets/boxesImage.png'
import movingImage from '../../shared/assets/movingImage.png'
import sofaImage from '../../shared/assets/Sofa.png'
import HouseImage from '../../shared/assets/HouseImage.png'
export const SERVICE_OPTIONS: ServiceOptionData[] = [
  { id: 'boxes', title: 'صناديق فقط', description: 'صناديق متينة وقابلة لإعادة الاستخدام، توصلك لبابك.', note: 'رتّبها على راحتك', icon: Box, visual: Boxes, image: boxesImage },
  { id: 'boxes-move', title: 'صناديق + نقل وتغليف', description: 'صناديقك ونقلها علينا، والتعبئة حسب اختيارك.', note: 'مرونة أكثر', icon: Truck, visual: PackagePlus, image: movingImage },
  { id: 'furniture', title: 'نقل الأثاث فقط', description: 'قطعة واحدة أو عدة قطع، نوصلها بكل عناية.', note: 'للأشياء اللي تهمّك', icon: Home, visual: Sofa, image: sofaImage },
  { id: 'full', title: 'النقل الكامل', description: 'من أول صندوق لآخر تفصيلة، نتولّى كل شيء.', note: 'نقلة بلا تعب', icon: Sparkles, visual: House, image: HouseImage },
]
export const SERVICE_NAMES: Record<ServiceId, string> = { boxes: 'تأجير صناديق فقط', 'boxes-move': 'صناديق + نقل وتغليف', furniture: 'نقل الأثاث فقط', full: 'النقل الكامل' }
export const SERVICE_IDS = Object.keys(SERVICE_NAMES) as ServiceId[]
export const isServiceId = (value: string | undefined): value is ServiceId => SERVICE_IDS.includes(value as ServiceId)
export const SERVICE_SLUGS: Record<ServiceId, string> = {
  boxes: 'box-rental',
  'boxes-move': 'box-rental-moving',
  furniture: 'furniture-moving',
  full: 'full-moving',
}
export const serviceIdFromSlug = (slug: string): ServiceId | undefined =>
  SERVICE_IDS.find((id) => SERVICE_SLUGS[id] === slug)
export const BOOKING_STEPS = ['اختر خدمتك', 'تفاصيل النقلة', 'ملخص عرض السعر']
