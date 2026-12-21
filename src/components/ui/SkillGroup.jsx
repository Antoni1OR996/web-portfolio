import { Workflow } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage.js'

export default function SkillGroup({ group, className = '' }) {
  const { t } = useLanguage()
  const { titleKey, items, featured } = group

  return (
    <div
      className={`min-w-0 rounded-lg border p-5 ${
        featured ? 'border-ink bg-surface' : 'border-line'
      } ${className}`}
    >
      <h3 className="flex items-center gap-2 text-lg font-semibold break-words">
        {featured && <Workflow aria-hidden="true" className="size-5 shrink-0" />}
        {t(titleKey)}
      </h3>
      <ul role="list" className="mt-4 flex flex-wrap gap-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="max-w-full rounded-md border border-line bg-raised px-3 py-1.5 text-sm break-words"
          >
            {item.labelKey ? t(item.labelKey) : item.name}
          </li>
        ))}
      </ul>
    </div>
  )
}
