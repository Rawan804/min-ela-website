import type { DraftReadinessIssue } from '../types/order.types'

/** أسماء الحقول التي يرجعها الباك في requirements.missingFields، بالعربي للزبون. */
const FIELD_LABELS: Record<string, string> = {
  packageId: 'اختيار الباقة',
  boxQuantity: 'عدد الصناديق',
  inspectionRequested: 'نوع النقل (رحلة واحدة أو معاينة)',
  'addresses.boxDeliveryAddressId': 'عنوان استلام الصناديق',
  'addresses.boxReturnAddressId': 'عنوان إرجاع الصناديق',
  'addresses.originAddressId': 'عنوان الانطلاق',
  'addresses.destinationAddressId': 'عنوان الوجهة',
  'windows.boxDelivery': 'موعد استلام الصناديق',
  'windows.boxReturn': 'موعد إرجاع الصناديق',
  'windows.moving': 'موعد النقل',
}

/** حقول بأسماء متفرعة (مثل contacts.boxDelivery.contactName) نطابقها بالبادئة. */
const PREFIX_LABELS: Array<[string, string]> = [
  ['propertyDetails', 'مساحة العقار أو عدد الغرف'],
  ['contacts', 'بيانات التواصل'],
  ['temporaryStorage', 'بيانات التخزين المؤقت'],
]

const FALLBACK_LABEL = 'معلومات إضافية'

export function fieldLabel(field: string): string {
  const exact = FIELD_LABELS[field]
  if (exact) return exact
  const byPrefix = PREFIX_LABELS.find(([prefix]) => field === prefix || field.startsWith(`${prefix}.`))
  return byPrefix ? byPrefix[1] : FALLBACK_LABEL
}

/** قائمة عربية بدون تكرار، جاهزة للعرض. */
export function missingFieldLabels(fields: string[]): string[] {
  return [...new Set(fields.map(fieldLabel))]
}

/** رسائل المشاكل حسب الكود. رسائل الباك إنجليزية، فلا نعرضها للزبون. */
const ISSUE_MESSAGES: Record<string, string> = {
  REQUIRED_FIELD: 'هذه المعلومة مطلوبة لإكمال الطلب.',
  PACKAGE_NOT_ELIGIBLE: 'الباقة المختارة غير مناسبة لهذا الطلب. اختر باقة أخرى أو اطلب معاينة.',
}

export function issueMessage(issue: DraftReadinessIssue): string {
  return ISSUE_MESSAGES[issue.code] ?? `يرجى مراجعة: ${fieldLabel(issue.field)}.`
}
