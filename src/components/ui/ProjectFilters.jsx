import { useLanguage } from '../../hooks/useLanguage.js'
import { ALL_FILTER } from '../../utils/portfolio.js'

export default function ProjectFilters({ types, selected, onSelect }) {
  const { t } = useLanguage()
  const options = [
    { value: ALL_FILTER, labelKey: 'portfolio.filters.all' },
    ...types.map((type) => ({ value: type, labelKey: `portfolio.types.${type}` })),
  ]

  return (
    <div role="group" aria-label={t('portfolio.filters.label')} className="flex flex-wrap gap-2">
      {options.map(({ value, labelKey }) => (
        <button
          key={value}
          type="button"
          aria-pressed={selected === value}
          onClick={() => onSelect(value)}
          className="cursor-pointer rounded-md border border-line px-3 py-2 text-sm font-medium transition-[border-color] hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-ink-inverse underline-offset-4 forced-colors:aria-pressed:underline"
        >
          {t(labelKey)}
        </button>
      ))}
    </div>
  )
}
