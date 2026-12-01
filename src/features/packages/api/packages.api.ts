import type { PackagePublic } from '../types/package.types'
import { MOCK_SERVICE_IDS } from '../../booking/api/booking.mock'

const FULL = MOCK_SERVICE_IDS.full
/** MOCK DATA: content taken from the Figma cards. */
const MOCK_PACKAGES: PackagePublic[] = [
  { id: 'light', serviceId: FULL, audienceLabel: 'للمنازل', name: 'بداية خفيفة', propertySummary: '١–٢ غرفة', rentalSummary: '٥ أيام تأجير صناديق',
    includes: ['١٥ صندوقًا قابلًا لإعادة الاستخدام', 'تعبئة الأغراض وفك الأثاث', 'تحميل ونقل وتنزيل وتركيب'], paidAddOns: ['تخزين مؤقت', 'نقل القطع الخاصة'], inspectionPolicy: 'OPTIONAL' },
  { id: 'family', serviceId: FULL, audienceLabel: 'للمنازل', name: 'الباقة العائلية', propertySummary: '٣–٤ غرف', rentalSummary: '٧ أيام تأجير صناديق',
    includes: ['٣٠ صندوقًا قابلًا لإعادة الاستخدام', 'تعبئة وفك وتركيب الأثاث', 'فريق تحميل ونقل وتنزيل'], paidAddOns: ['تخزين مؤقت', 'صناديق وأيام إضافية'], inspectionPolicy: 'OPTIONAL' },
  { id: 'big', serviceId: FULL, audienceLabel: 'للمنازل', name: 'بيت كبير', propertySummary: '٥ غرف فأكثر', rentalSummary: '١٠ أيام تأجير صناديق',
    includes: ['٥٠ صندوقًا قابلًا لإعادة الاستخدام', 'تعبئة وفك وتركيب مخصص', 'فريق نقل مخصص'], paidAddOns: ['تخزين مؤقت', 'نقل القطع الخاصة'], inspectionPolicy: 'REQUIRED' },
  { id: 'business', serviceId: FULL, audienceLabel: 'للشركات', name: 'الأعمال والمكاتب', propertySummary: '٦ مكاتب فأكثر · حسب المعاينة', rentalSummary: '٧ أيام تأجير صناديق',
    includes: ['صناديق حجم العمل', 'تعبئة الملفات وفك المكاتب', 'نقل وتركيب الأثاث المكتبي'], paidAddOns: ['نقل الخوادم والأجهزة', 'تخزين أو نقل خارج الدوام'], inspectionPolicy: 'REQUIRED' },
]
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 250))

/** CUS-003 GET /services/{serviceId}/packages */
export async function getServicePackages(serviceId: number): Promise<PackagePublic[]> {
  await wait()
  return MOCK_PACKAGES.filter((p) => p.serviceId === serviceId)
}
