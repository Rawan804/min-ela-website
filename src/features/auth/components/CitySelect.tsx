import { forwardRef, type SelectHTMLAttributes } from 'react'
import { SYRIAN_CITIES } from '../constants'
interface Props extends SelectHTMLAttributes<HTMLSelectElement> { error?: string }
const CitySelect = forwardRef<HTMLSelectElement, Props>(({ error, ...rest }, ref) =>
  <label className="mt-3 block"><span className="mb-1.5 block text-sm font-bold">المدينة / المحافظة</span>
    <select ref={ref} className="field" defaultValue="" {...rest}><option value="" disabled>اختر مدينتك أو محافظتك</option>{SYRIAN_CITIES.map(c => <option key={c}>{c}</option>)}</select>
    {error && <span className="text-xs text-coral">{error}</span>}</label>)
export default CitySelect
