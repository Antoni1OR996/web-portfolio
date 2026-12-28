import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme.js'
import { useLanguage } from '../../hooks/useLanguage.js'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const { t } = useLanguage()
  const isDark = theme === 'dark'
  const Icon = isDark ? Sun : Moon

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm text-ink transition-[background-color,color] duration-200 hover:bg-surface"
    >
      <Icon aria-hidden="true" className="size-4" />
      {isDark ? t('theme.toLight') : t('theme.toDark')}
    </button>
  )
}
