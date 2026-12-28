import { navigation } from '../../data/navigation.js'
import { useActiveSection } from '../../hooks/useActiveSection.js'
import { useLanguage } from '../../hooks/useLanguage.js'

const sectionIds = navigation.map((item) => item.id)

export default function NavLinks({ onNavigate }) {
  const { t } = useLanguage()
  const active = useActiveSection(sectionIds)

  return (
    <nav aria-label={t('a11y.mainNav')}>
      <ul className="flex flex-col gap-1">
        {navigation.map(({ id, labelKey }) => {
          const isActive = active === id
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={onNavigate}
                aria-current={isActive ? 'true' : undefined}
                className={`block rounded-md px-3 py-2 underline-offset-4 transition-[background-color,color] duration-200 ${
                  isActive
                    ? 'bg-raised font-medium text-ink forced-colors:underline'
                    : 'text-ink-muted hover:bg-surface hover:text-ink'
                }`}
              >
                {t(labelKey)}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
