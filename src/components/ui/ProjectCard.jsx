import { ExternalLink } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage.js'
import { formatDate } from '../../utils/format.js'

export default function ProjectCard({ project }) {
  const { t, locale } = useLanguage()
  const { nameKey, summaryKey, description, updatedAt, url, author } = project
  const name = nameKey ? t(nameKey) : project.name
  const summary = summaryKey ? t(summaryKey) : (description ?? t('portfolio.noSummary'))

  return (
    <article className="relative rounded-lg border border-line bg-surface p-5 break-words transition-[border-color] hover:border-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
      <h3 className="text-lg font-semibold">{name}</h3>
      <p className="mt-3 leading-relaxed text-ink-muted">{summary}</p>
      <dl className="mt-4 space-y-1 text-sm">
        <div className="flex flex-wrap gap-x-2">
          <dt className="text-ink-muted">{t('portfolio.lastVersion')}:</dt>
          <dd>
            <time dateTime={updatedAt}>{formatDate(updatedAt, locale)}</time>
          </dd>
        </div>
        <div className="flex flex-wrap gap-x-2">
          <dt className="text-ink-muted">{t('portfolio.author')}:</dt>
          <dd>{author}</dd>
        </div>
      </dl>
      {/* El ::after extiende el área del enlace a toda la tarjeta, que muestra el foco. */}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t('portfolio.viewCode')}: ${name}`}
        className="mt-3 inline-flex items-center gap-2 py-2 text-sm font-medium underline underline-offset-4 after:absolute after:inset-0 after:rounded-lg focus-visible:outline-hidden!"
      >
        {t('portfolio.viewCode')}
        <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
      </a>
    </article>
  )
}
