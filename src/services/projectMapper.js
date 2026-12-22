// Funciones puras que convierten los repositorios en crudo de GitHub en proyectos.
import { profile } from '../data/profile.js'
import {
  authorizedRepos,
  projectTypes,
  typeByLanguage,
  typeByTopic,
} from '../data/projectRules.js'

// Únicos campos de la API que se conservan (y que se guardan en caché).
export function pickRepoFields(repo) {
  return {
    id: repo.id,
    name: repo.name,
    description: repo.description,
    language: repo.language,
    topics: repo.topics,
    pushed_at: repo.pushed_at,
    html_url: repo.html_url,
    fork: repo.fork,
    archived: repo.archived,
    disabled: repo.disabled,
  }
}

// Ignora mayúsculas y minúsculas, igual que GitHub con los nombres de repositorio.
function findRules(name, allowList) {
  if (typeof name !== 'string') return null
  const wanted = name.toLowerCase()
  const match = Object.keys(allowList).find((key) => key.toLowerCase() === wanted)
  return match ? allowList[match] : null
}

export function isGitHubUrl(value) {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return (
      url.protocol === 'https:' &&
      url.hostname === 'github.com' &&
      url.port === '' &&
      url.username === '' &&
      url.password === ''
    )
  } catch {
    return false
  }
}

function toIsoDate(value) {
  if (typeof value !== 'string') return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

export function isVisibleRepo(repo, allowList = authorizedRepos) {
  return (
    Number.isSafeInteger(repo?.id) &&
    Boolean(findRules(repo.name, allowList)) &&
    !repo.fork &&
    !repo.archived &&
    !repo.disabled &&
    isGitHubUrl(repo.html_url) &&
    toIsoDate(repo.pushed_at) !== null
  )
}

// Precedencia: ajuste local > topics > lenguaje > other.
export function classifyRepo(repo, rules) {
  if (rules?.type) return rules.type

  const topics = Array.isArray(repo.topics) ? repo.topics : []
  const topic = topics.find((item) => typeof item === 'string' && Object.hasOwn(typeByTopic, item))
  if (topic) return typeByTopic[topic]

  if (typeof repo.language === 'string' && Object.hasOwn(typeByLanguage, repo.language)) {
    return typeByLanguage[repo.language]
  }

  return projectTypes.other
}

function toProject(repo, rules) {
  const description = typeof repo.description === 'string' ? repo.description.trim() : ''

  return {
    id: repo.id,
    name: repo.name,
    nameKey: rules.nameKey ?? null,
    summaryKey: rules.summaryKey ?? null,
    description: description || null,
    updatedAt: toIsoDate(repo.pushed_at),
    url: repo.html_url,
    author: profile.name,
    type: classifyRepo(repo, rules),
  }
}

// Filtra, normaliza y ordena por fecha descendente.
export function mapReposToProjects(repos, allowList = authorizedRepos) {
  return repos
    .filter((repo) => isVisibleRepo(repo, allowList))
    .map((repo) => toProject(repo, findRules(repo.name, allowList)))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}
