// Funciones puras de la vista del Portfolio.
import { projectTypes } from '../data/projectRules.js'
import { formatRetryTime } from './format.js'

export const ALL_FILTER = 'all'

// 'loading' | 'error' | 'empty' | 'list'. Mientras se reintenta se mantiene la vista anterior.
export function getPortfolioView({ projects, error }) {
  if (!projects) return error ? 'error' : 'loading'
  return projects.length === 0 ? 'empty' : 'list'
}

// Tipos presentes en los proyectos, en el orden en que se declaran.
export function getFilterTypes(projects) {
  const present = new Set((projects ?? []).map((project) => project.type))
  return Object.values(projectTypes).filter((type) => present.has(type))
}

export function resolveFilter(selected, types) {
  return types.includes(selected) ? selected : ALL_FILTER
}

export function filterProjects(projects, filter) {
  if (filter === ALL_FILTER) return projects
  return projects.filter((project) => project.type === filter)
}

function getErrorMessage(error, t, locale, now) {
  if (error?.code !== 'rate_limit') return t('portfolio.error.generic')

  const time = formatRetryTime(error.resetAt, locale, now)
  const when = time
    ? t('portfolio.error.retryAt').replace('{time}', time)
    : t('portfolio.error.retryLater')
  return `${t('portfolio.error.rateLimit')} ${when}`
}

// Texto del aviso visible, o null si no hay nada que avisar.
export function getPortfolioNotice({ view, source, error }, t, locale, now) {
  if (view === 'error') return getErrorMessage(error, t, locale, now)
  if (source !== 'stale') return null

  const stale = t('portfolio.stale')
  if (error?.code !== 'rate_limit') return stale
  return `${stale} ${getErrorMessage(error, t, locale, now)}`
}

// Texto de la región de estado que anuncian los lectores de pantalla.
export function getPortfolioStatus({ view, isRetrying, notice }, t) {
  if (view === 'loading') return t('portfolio.loading')
  if (isRetrying) return t('portfolio.retrying')
  if (view === 'error') return notice
  const result = t(view === 'empty' ? 'portfolio.empty' : 'portfolio.loaded')
  return notice ? `${notice} ${result}` : result
}
