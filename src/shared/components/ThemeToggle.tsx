import { Moon, Sun } from 'lucide-react'
import { useThemeStore } from '../../app/store/useThemeStore'

export default function ThemeToggle() {
  const theme = useThemeStore((s) => s.theme)
  const toggle = useThemeStore((s) => s.toggle)
  const dark = theme === 'dark'
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={dark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'} aria-pressed={dark}>
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}
