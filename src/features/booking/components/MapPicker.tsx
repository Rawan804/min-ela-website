import { useEffect, useRef, useState } from 'react'
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { LoaderCircle, MapPin, Search, X } from 'lucide-react'
import type { BookingLocation } from '../types/booking.types'
import { resolveLocation } from '../../catalog/api/catalogApi'
import { getErrorMessage } from '../../../shared/services/axiosError'
import 'leaflet/dist/leaflet.css'

interface Props {
  open: boolean
  title: string
  location: BookingLocation | null
  onClose: () => void
  onConfirm: (location: BookingLocation) => void
}

interface MapPoint {
  latitude: number
  longitude: number
}

interface SearchResult {
  display_name: string
  lat: string
  lon: string
}

const DAMASCUS_CENTER: [number, number] = [33.5138, 36.2765]

function isSearchResult(value: unknown): value is SearchResult {
  if (typeof value !== 'object' || value === null) return false
  if (!('display_name' in value) || !('lat' in value) || !('lon' in value)) return false

  return typeof value.display_name === 'string'
    && typeof value.lat === 'string'
    && typeof value.lon === 'string'
    && Number.isFinite(Number(value.lat))
    && Number.isFinite(Number(value.lon))
}

function isCoordinateLabel(value: string) {
  return /^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/.test(value)
}

function MapClickHandler({ onPick }: { onPick: (point: MapPoint) => void }) {
  useMapEvents({
    click(event) {
      onPick({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      })
    },
  })

  return null
}

function MapPointController({ point }: { point: MapPoint | null }) {
  const map = useMap()

  useEffect(() => {
    if (point) {
      map.setView([point.latitude, point.longitude], Math.max(map.getZoom(), 16), { animate: false })
    }
  }, [map, point])

  return null
}

export default function MapPicker({
  open,
  title,
  location,
  onClose,
  onConfirm,
}: Props) {
  const [point, setPoint] = useState<MapPoint | null>(null)
  const [searchText, setSearchText] = useState('')
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null)
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isResolving, setIsResolving] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [resolveError, setResolveError] = useState('')
  const lastSearchAt = useRef(0)
  const activeSearch = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!open) return

    const savedAddress = location?.formattedAddress.trim() ?? ''
    setPoint(
      location?.latitude !== undefined && location.longitude !== undefined
        ? { latitude: location.latitude, longitude: location.longitude }
        : null,
    )
    setSearchText(isCoordinateLabel(savedAddress) ? '' : savedAddress)
    setSelectedAddress(
      location?.latitude !== undefined && savedAddress && !isCoordinateLabel(savedAddress)
        ? savedAddress
        : null,
    )
    setSearchResults([])
    setSearchError('')
    setResolveError('')

    return () => activeSearch.current?.abort()
  }, [open, location?.latitude, location?.longitude])

  if (!open) return null

  const searchLocations = async () => {
    const query = searchText.trim()
    if (!query) {
      setSearchError('اكتب اسم منطقة أو شارع للبحث.')
      return
    }

    const elapsed = Date.now() - lastSearchAt.current
    if (elapsed < 1000) {
      setSearchError('انتظر لحظة قبل إجراء بحث جديد.')
      return
    }

    activeSearch.current?.abort()
    const controller = new AbortController()
    activeSearch.current = controller
    lastSearchAt.current = Date.now()
    setIsSearching(true)
    setSearchError('')
    setSearchResults([])

    try {
      const params = new URLSearchParams({
        q: query,
        format: 'jsonv2',
        limit: '5',
        'accept-language': 'ar',
      })
      const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })
      if (!response.ok) throw new Error(`Location search failed with status ${response.status}`)

      const data: unknown = await response.json()
      const results = Array.isArray(data) ? data.filter(isSearchResult) : []
      setSearchResults(results)
      if (results.length === 0) setSearchError('لم نعثر على نتائج. جرّب كتابة اسم أوضح.')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      console.error('OpenStreetMap location search failed', error)
      setSearchError('تعذر البحث الآن. تحقق من اتصال الإنترنت وحاول مجدداً.')
    } finally {
      if (activeSearch.current === controller) {
        activeSearch.current = null
        setIsSearching(false)
      }
    }
  }

  const selectSearchResult = (result: SearchResult) => {
    setPoint({ latitude: Number(result.lat), longitude: Number(result.lon) })
    setSelectedAddress(result.display_name)
    setSearchText(result.display_name)
    setSearchResults([])
    setSearchError('')
  }

  const pickMapPoint = (nextPoint: MapPoint) => {
    setPoint(nextPoint)
    setSelectedAddress(null)
    setSearchText('')
    setSearchResults([])
    setSearchError('')
    setResolveError('')
  }

  const confirmLocation = async () => {
    if (!point) return
    setIsResolving(true)
    setResolveError('')
    try {
      const latitude = Number(point.latitude.toFixed(6))
      const longitude = Number(point.longitude.toFixed(6))
      const resolved = await resolveLocation(latitude, longitude)
      const formattedAddress = selectedAddress || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
      onConfirm({ formattedAddress, latitude, longitude, ...resolved })
      onClose()
    } catch (error) {
      setResolveError(getErrorMessage(error))
    } finally {
      setIsResolving(false)
    }
  }

  const center: [number, number] = point
    ? [point.latitude, point.longitude]
    : DAMASCUS_CENTER

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-navy/70 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="map-picker-title"
        className="max-h-[calc(100vh-1.5rem)] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        dir="rtl"
      >
        <header className="flex items-center justify-between gap-4 border-b border-navy/10 px-4 py-3 sm:px-5">
          <div>
            <h2 id="map-picker-title" className="font-extrabold text-navy">
              حدد {title} على الخريطة
            </h2>
            <p className="mt-1 text-xs text-navy/60">ابحث عن العنوان أو انقر على الموقع المطلوب.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الخريطة"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-cream text-navy transition hover:bg-sand"
          >
            <X size={18} />
          </button>
        </header>

        <div className="p-3 sm:p-5">
          <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <input
              type="search"
              value={searchText}
              onChange={(event) => {
                setSearchText(event.target.value)
                setSearchError('')
              }}
              placeholder="ابحث عن مدينة أو حي أو شارع"
              aria-label="ابحث عن موقع على الخريطة"
              autoComplete="off"
              className="field min-w-0"
              dir="rtl"
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  void searchLocations()
                }
              }}
            />
            <button
              type="button"
              onClick={() => void searchLocations()}
              className="btn-coral gap-2"
              disabled={isSearching}
            >
              {isSearching ? <LoaderCircle className="animate-spin" size={16} /> : <Search size={16} />}
              <span>بحث</span>
            </button>
          </div>

          {searchError && (
            <p role="alert" className="mb-3 text-sm text-coral">{searchError}</p>
          )}

          {searchResults.length > 0 && (
            <ul className="mb-3 max-h-40 divide-y divide-navy/10 overflow-y-auto rounded-xl border border-navy/10">
              {searchResults.map((result) => (
                <li key={`${result.lat},${result.lon},${result.display_name}`}>
                  <button
                    type="button"
                    onClick={() => selectSearchResult(result)}
                    className="w-full px-3 py-2 text-start text-sm leading-6 text-navy transition hover:bg-cream"
                  >
                    {result.display_name}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="relative h-[18rem] overflow-hidden rounded-xl bg-cream sm:h-[25rem]">
            <MapContainer
              center={center}
              zoom={point ? 16 : 12}
              scrollWheelZoom
              className="absolute inset-0"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapClickHandler onPick={pickMapPoint} />
              <MapPointController point={point} />
              {point && (
                <CircleMarker
                  center={[point.latitude, point.longitude]}
                  radius={9}
                  pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#e76f51', fillOpacity: 1 }}
                />
              )}
            </MapContainer>
          </div>

          <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-navy/60">
            <MapPin size={15} className="mt-0.5 shrink-0" />
            <span>اختر نتيجة البحث أو انقر على الخريطة. سيتم حفظ إحداثيات الموقع المحدد.</span>
          </p>

          {point && (
            <p className="mt-2 text-xs text-navy/60" dir="ltr">
              {point.latitude.toFixed(5)}, {point.longitude.toFixed(5)}
            </p>
          )}
          {resolveError && <p role="alert" className="mt-3 text-sm text-coral">{resolveError}</p>}
        </div>

        <footer className="flex flex-wrap justify-end gap-2 border-t border-navy/10 px-4 py-3 sm:px-5">
          <button type="button" className="btn-light" onClick={onClose}>
            إلغاء
          </button>
          <button
            type="button"
            className="btn-coral gap-2"
            onClick={() => void confirmLocation()}
            disabled={!point || isResolving}
          >
            {isResolving ? <LoaderCircle className="animate-spin" size={16} /> : null}
            {isResolving ? 'جارٍ التحقق…' : 'تأكيد الموقع'}
          </button>
        </footer>
      </section>
    </div>
  )
}
