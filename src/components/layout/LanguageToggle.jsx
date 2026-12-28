import { SUPPORTED_LANGS } from '../../i18n/index.js'
import { useLanguage } from '../../hooks/useLanguage.js'

export default function LanguageToggle() {
  const { lang, setLang, t } = useLanguage()

  return (
    <div
      role="group"
      aria-label={t('language.label')}
      className="inline-flex rounded-md border border-line"
    >
      {SUPPORTED_LANGS.map((code) => {
        const isActive = lang === code
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={isActive}
            aria-label={`${code.toUpperCase()}, ${t(`language.${code}`)}`}
            className={`px-3 py-2 text-sm font-medium underline-offset-4 transition-[background-color,color] duration-200 first:rounded-l-md last:rounded-r-md focus-visible:z-10 focus-visible:rounded-md forced-colors:aria-pressed:underline ${
              isActive ? 'bg-ink text-ink-inverse' : 'text-ink hover:bg-surface'
            }`}
          >
            {code.toUpperCase()}
          </button>
        )
      })}
    </div>
  )
}
