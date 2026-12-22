// Acceso a la API pública de GitHub con caché en sessionStorage.
import { profile } from '../data/profile.js'
import { readSessionStorage, writeSessionStorage } from '../utils/storage.js'
import { mapReposToProjects, pickRepoFields } from './projectMapper.js'

const GITHUB_USER = new URL(profile.github).pathname.replace(/^\/|\/$/g, '')
const REPOS_URL = `https://api.github.com/users/${GITHUB_USER}/repos?type=owner&sort=pushed&per_page=100`
const CACHE_KEY = 'portfolio-github-repos-v1'
const CACHE_TTL_MS = 15 * 60 * 1000
const TIMEOUT_MS = 8000

export class GitHubError extends Error {
  // code: 'rate_limit' | 'http' | 'network' | 'timeout' | 'invalid_response'
  constructor(code, { status = null, resetAt = null, cause } = {}) {
    super(`GitHub request failed: ${code}`, { cause })
    this.name = 'GitHubError'
    this.code = code
    this.status = status
    this.resetAt = resetAt // Fecha ISO en la que se puede reintentar, o null.
  }
}

const isRecord = (value) => typeof value === 'object' && value !== null

function readCache() {
  try {
    const cache = JSON.parse(readSessionStorage(CACHE_KEY))
    if (!Number.isFinite(cache?.savedAt) || !Array.isArray(cache.repos)) return null
    return { savedAt: cache.savedAt, repos: cache.repos.filter(isRecord) }
  } catch {
    return null
  }
}

function isFresh(savedAt) {
  const age = Date.now() - savedAt
  return age >= 0 && age < CACHE_TTL_MS
}

function getResetAt(headers) {
  const retryAfter = Number(headers.get('retry-after') ?? NaN)
  let time = NaN

  if (Number.isFinite(retryAfter)) {
    time = Date.now() + retryAfter * 1000
  } else if (headers.get('x-ratelimit-remaining') === '0') {
    time = Number(headers.get('x-ratelimit-reset') ?? NaN) * 1000
  }

  const date = new Date(time)
  return time > 0 && !Number.isNaN(date.getTime()) ? date.toISOString() : null
}

async function toHttpError(response) {
  const { status, headers } = response
  let isRateLimit = status === 429

  if (status === 403) {
    isRateLimit =
      headers.get('x-ratelimit-remaining') === '0' || headers.get('retry-after') !== null

    if (!isRateLimit) {
      const body = await response.json().catch(() => null)
      isRateLimit = /rate limit|abuse detection/i.test(body?.message ?? '')
    }
  }

  return isRateLimit
    ? new GitHubError('rate_limit', { status, resetAt: getResetAt(headers) })
    : new GitHubError('http', { status })
}

const createAbortError = () => new DOMException('The operation was aborted.', 'AbortError')

async function requestRepos(signal) {
  const controller = new AbortController()
  let timedOut = false
  const timeoutId = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, TIMEOUT_MS)
  const abort = () => controller.abort()
  signal?.addEventListener('abort', abort, { once: true })

  try {
    const response = await fetch(REPOS_URL, { signal: controller.signal })
    if (!response.ok) throw await toHttpError(response)

    const data = await response.json()
    if (!Array.isArray(data)) throw new GitHubError('invalid_response')

    // La cancelación o el timeout pueden llegar mientras se lee la respuesta.
    controller.signal.throwIfAborted()
    return data.filter(isRecord).map(pickRepoFields)
  } catch (error) {
    if (signal?.aborted) throw createAbortError()
    if (timedOut) throw new GitHubError('timeout', { cause: error })
    if (error instanceof GitHubError) throw error
    const code = error instanceof SyntaxError ? 'invalid_response' : 'network'
    throw new GitHubError(code, { cause: error })
  } finally {
    clearTimeout(timeoutId)
    signal?.removeEventListener('abort', abort)
  }
}

// Devuelve { projects, source: 'network' | 'cache' | 'stale', error? }.
// Lanza GitHubError si no hay datos, o AbortError si el llamante cancela.
export async function fetchProjects({ signal } = {}) {
  if (signal?.aborted) throw createAbortError()

  const cache = readCache()
  if (cache && isFresh(cache.savedAt)) {
    return { projects: mapReposToProjects(cache.repos), source: 'cache' }
  }

  try {
    const repos = await requestRepos(signal)
    writeSessionStorage(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), repos }))
    return { projects: mapReposToProjects(repos), source: 'network' }
  } catch (error) {
    if (!cache || !(error instanceof GitHubError)) throw error
    return { projects: mapReposToProjects(cache.repos), source: 'stale', error }
  }
}
