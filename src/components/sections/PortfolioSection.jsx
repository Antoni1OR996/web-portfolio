import { useEffect, useRef, useState } from 'react'
import Section from '../ui/Section.jsx'
import PortfolioNotice from '../ui/PortfolioNotice.jsx'
import ProjectCard from '../ui/ProjectCard.jsx'
import ProjectFilters from '../ui/ProjectFilters.jsx'
import ProjectSkeleton from '../ui/ProjectSkeleton.jsx'
import { useLanguage } from '../../hooks/useLanguage.js'
import { useProjects } from '../../hooks/useProjects.js'
import {
  ALL_FILTER,
  filterProjects,
  getFilterTypes,
  getPortfolioNotice,
  getPortfolioStatus,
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

  const notice = getPortfolioNotice({ view, source, error }, t, locale)

  return (
    <Section id="portfolio" titleKey="sections.portfolio.title">
      <p role="status" className="sr-only">
        {getPortfolioStatus({ view, isRetrying, notice }, t)}
      </p>
      <div
        ref={contentRef}
        role="group"
        aria-labelledby="portfolio-title"
        tabIndex={-1}
        className="space-y-4 rounded-lg focus-visible:outline-offset-8!"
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
