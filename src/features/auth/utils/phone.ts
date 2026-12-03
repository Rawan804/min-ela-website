const AR_TO_LATIN: Record<string, string> = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' }

/** "+963 912 345 678", "0912345678", "٠٩١٢٣٤٥٦٧٨" → "912345678" (national number without the country code). */
export function normalizePhone(value: string): string {
  const digits = value.replace(/[٠-٩]/g, (d) => AR_TO_LATIN[d]).replace(/[^\d+]/g, '')
  return digits.replace(/^\+?963/, '').replace(/^00963/, '').replace(/^0+/, '')
}
export const isSyrianMobile = (value: string) => /^9\d{8}$/.test(normalizePhone(value))
