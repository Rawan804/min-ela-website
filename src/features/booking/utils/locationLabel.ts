import type { BookingLocation } from '../types/booking.types'

const COORDINATES_PATTERN = /^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/

export function getLocationLabel(location: BookingLocation | null, fallback: string) {
  const address = location?.formattedAddress.trim()
  if (!address) return fallback
  if (COORDINATES_PATTERN.test(address)) return 'موقع محدد على الخريطة'
  return address.split(',').map((part) => part.trim()).filter(Boolean).slice(0, 2).join('، ')
}
