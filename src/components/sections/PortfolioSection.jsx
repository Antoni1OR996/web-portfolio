import { useEffect, useRef, useState } from 'react'
import Section from '../ui/Section.jsx'
import PortfolioNotice from '../ui/PortfolioNotice.jsx'
import ProjectCard from '../ui/ProjectCard.jsx'
import ProjectFilters from '../ui/ProjectFilters.jsx'
import ProjectSkeleton from '../ui/ProjectSkeleton.jsx'
import { useLanguage } from '../../hooks/useLanguage.js'
import { useProjects } from '../../hooks/useProjects.js'
import { formatRetryTime } from '../../utils/format.js'
import {
  ALL_FILTER,
  filterProjects,
  getFilterTypes,
  getPortfolioView,
  resolveFilter,
} from '../../utils/portfolio.js'

export default function PortfolioSection() {
  const { t, locale } = useLanguage()
  const { projects, source, error, isLoading, retry } = useProjects()
  const [selected, setSelected] = useState(ALL_FILTER)
  const contentRef = useRef(null)
  const retryRequested = useRef(false)

  const view = getPortfolioView({ projects, error })
  const types = getFilterTypes(projects)
  const filter = resolveFilter(selected, types)
  const isStale = source === 'stale'
  const isRetrying = isLoading && view !== 'loading'

  // Tras un reintento con éxito el botón desaparece: el foco pasa al contenido,
  // salvo que el usuario ya lo haya llevado a otro sitio.
  useEffect(() => {
    if (isLoading || !retryRequested.current) return
    retryRequested.current = false

    const focusLost = !document.activeElement || document.activeElement === document.body
    if (!error && focusLost) contentRef.current?.focus({ preventScroll: true })
  }, [isLoading, error])

  const handleRetry = () => {
    retryRequested.current = true
    retry()
  }

  const getErrorMessage = () => {
    if (error?.code !== 'rate_limit') return t('portfolio.error.generic')

    const time = formatRetryTime(error.resetAt, locale)
    const when = time
      ? t('portfolio.error.retryAt').replace('{time}', time)
      : t('portfolio.error.retryLater')
    return `${t('portfolio.error.rateLimit')} ${when}`
  }

  let notice = null
  if (view === 'error') {
    notice = getErrorMessage()
  } else if (isStale) {
    notice = t('portfolio.stale')
    if (error?.code === 'rate_limit') notice = `${notice} ${getErrorMessage()}`
  }

  const getStatus = () => {
    if (view === 'loading') return t('portfolio.loading')
    if (isRetrying) return t('portfolio.retrying')
    if (view === 'error') return notice
    const result = t(view === 'empty' ? 'portfolio.empty' : 'portfolio.loaded')
    return notice ? `${notice} ${result}` : result
  }

  return (
    <Section id="portfolio" titleKey="sections.portfolio.title">
      <p role="status" className="sr-only">
        {getStatus()}
      </p>
      <div
        ref={contentRef}
        role="group"
        aria-labelledby="portfolio-title"
        tabIndex={-1}
        className="space-y-4"
      >
        <ProjectFilters types={types} selected={filter} onSelect={setSelected} />
        {notice && (
          <PortfolioNotice
            message={notice}
            onRetry={handleRetry}
            isRetrying={isRetrying}
            showProfileLink={view === 'error'}
          />
        )}
        {view === 'loading' && <ProjectSkeleton />}
        {view === 'empty' && <PortfolioNotice message={t('portfolio.empty')} showProfileLink />}
        {view === 'list' && (
          <ul role="list" className="space-y-4">
            {filterProjects(projects, filter).map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  )
}
