import { ExternalLink } from 'lucide-react'
import { featuredProjects } from '../../data/featuredProjects.js'
import { useLanguage } from '../../hooks/useLanguage.js'

export default function FeaturedProjects() {
  const { t } = useLanguage()

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-semibold tracking-tight">{t('featured.title')}</h2>
      <ul role="list" className="mt-6 space-y-4">
        {featuredProjects.map(({ id, nameKey, summaryKey, tech, repoUrl }) => (
          <li key={id} className="rounded-lg border border-line bg-surface p-5 break-words">
            <h3 className="text-lg font-semibold">{t(nameKey)}</h3>
            <ul role="list" className="mt-2 flex flex-wrap gap-2 text-sm">
              <li className="rounded-md border border-line bg-raised px-2 py-1">{tech}</li>
              <li className="rounded-md border border-ink px-2 py-1">
                {t('featured.inDevelopment')}
              </li>
            </ul>
            <p className="mt-3 leading-relaxed text-ink-muted">{t(summaryKey)}</p>
            {repoUrl && (
              <a
                href={repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t('featured.viewCode')}: ${t(nameKey)}`}
                className="mt-3 inline-flex items-center gap-2 py-2 text-sm font-medium underline underline-offset-4"
              >
                {t('featured.viewCode')}
                <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
