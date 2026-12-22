import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchProjects, GitHubError } from '../../src/services/github.js'

// Sin red: fetch y window.sessionStorage están simulados en todas las pruebas.

const REPOS_URL =
  'https://api.github.com/users/Antoni1OR996/repos?type=owner&sort=pushed&per_page=100'
const CACHE_KEY = 'portfolio-github-repos-v1'
const TTL_MS = 15 * 60 * 1000
const TIMEOUT_MS = 8000
const NOW = new Date('2026-06-01T10:00:00.000Z')
const AUTHORIZED = 'creador-etiquetas-alimentarias-cliente'

const makeRepo = (overrides = {}) => ({
  id: 1,
  name: AUTHORIZED,
  description: 'Etiquetas',
  language: 'PHP',
  topics: [],
  pushed_at: '2026-05-10T12:00:00Z',
  html_url: `https://github.com/Antoni1OR996/${AUTHORIZED}`,
  fork: false,
  archived: false,
  disabled: false,
  ...overrides,
})

const jsonResponse = (body, { status = 200, headers = {} } = {}) =>
  new Response(JSON.stringify(body), { status, headers })

const createStorage = () => {
  const data = new Map()
  return {
    getItem: vi.fn((key) => data.get(key) ?? null),
    setItem: vi.fn((key, value) => {
      data.set(key, String(value))
    }),
  }
}

// Promesa que solo termina (con AbortError) cuando se aborta la señal.
const untilAborted = (signal) =>
  new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () =>
      reject(new DOMException('The operation was aborted.', 'AbortError')),
    )
  })

const seedCache = (repos, age = 0) =>
  storage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now() - age, repos }))

const readSaved = () => JSON.parse(storage.getItem(CACHE_KEY))

const catchError = (promise) =>
  promise.then(
    () => {
      throw new Error('Se esperaba un rechazo')
    },
    (error) => error,
  )

let storage
let fetchMock

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
  storage = createStorage()
  fetchMock = vi.fn(async () => jsonResponse([makeRepo()]))
  vi.stubGlobal('window', { sessionStorage: storage })
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('petición', () => {
  it('llama una sola vez a la URL pública del usuario', async () => {
    await fetchProjects()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe(REPOS_URL)
  })

  it('no envía token, cabeceras ni credenciales', async () => {
    await fetchProjects()

    const [url, options] = fetchMock.mock.calls[0]
    expect(Object.keys(options)).toEqual(['signal'])
    expect(options.signal).toBeInstanceOf(AbortSignal)
    expect(url).not.toMatch(/token|client_id|client_secret|@/i)
  })
})

describe('respuesta correcta', () => {
  it('devuelve los proyectos con source network', async () => {
    const result = await fetchProjects()

    expect(result.source).toBe('network')
    expect(result).not.toHaveProperty('error')
    expect(result.projects).toEqual([
      expect.objectContaining({ id: 1, name: AUTHORIZED, author: 'Antoni Orengo' }),
    ])
  })

  it('aplica la lista blanca e ignora elementos que no son objetos', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse([null, 'texto', 3, makeRepo({ id: 2, name: 'otro' }), makeRepo()]),
    )

    const { projects } = await fetchProjects()

    expect(projects.map((project) => project.id)).toEqual([1])
  })

  it('guarda en caché solo los campos necesarios, con la hora', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse([makeRepo({ owner: { login: 'x' }, size: 0, private: false })]),
    )

    await fetchProjects()

    expect(readSaved()).toStrictEqual({ savedAt: NOW.getTime(), repos: [makeRepo()] })
  })

  it('una lista vacía es válida', async () => {
    fetchMock.mockResolvedValue(jsonResponse([]))

    await expect(fetchProjects()).resolves.toEqual({ projects: [], source: 'network' })
  })

  it('limpia el temporizador y el listener de la señal', async () => {
    const { signal } = new AbortController()
    const add = vi.spyOn(signal, 'addEventListener')
    const remove = vi.spyOn(signal, 'removeEventListener')

    await fetchProjects({ signal })

    expect(vi.getTimerCount()).toBe(0)
    expect(remove).toHaveBeenCalledWith('abort', add.mock.calls[0][1])
  })
})

describe('caché', () => {
  it('dentro del TTL no hace ninguna petición', async () => {
    await fetchProjects()
    vi.advanceTimersByTime(TTL_MS - 1)

    const result = await fetchProjects()

    expect(result.source).toBe('cache')
    expect(result.projects).toHaveLength(1)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('al cumplirse el TTL vuelve a la red y renueva savedAt', async () => {
    await fetchProjects()
    vi.advanceTimersByTime(TTL_MS)

    const result = await fetchProjects()

    expect(result.source).toBe('network')
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(readSaved().savedAt).toBe(NOW.getTime() + TTL_MS)
  })

  it('una caché con fecha futura no se considera fresca', async () => {
    seedCache([makeRepo()], -60_000)

    await expect(fetchProjects()).resolves.toMatchObject({ source: 'network' })
  })

  it('vuelve a filtrar lo leído de la caché', async () => {
    seedCache([
      null,
      makeRepo({ id: 2, name: 'no-autorizado' }),
      makeRepo({ id: 3, html_url: 'javascript:alert(1)' }),
      makeRepo(),
    ])

    const { projects, source } = await fetchProjects()

    expect(source).toBe('cache')
    expect(projects.map((project) => project.id)).toEqual([1])
  })

  it.each([
    ['JSON corrupto', '{no-es-json'],
    ['null', 'null'],
    ['un número', '7'],
    ['savedAt ausente', JSON.stringify({ repos: [] })],
    ['savedAt no numérico', JSON.stringify({ savedAt: 'hoy', repos: [] })],
    ['repos no es un array', JSON.stringify({ savedAt: NOW.getTime(), repos: {} })],
  ])('ignora una caché con %s y pide a la red', async (_label, raw) => {
    storage.setItem(CACHE_KEY, raw)

    await expect(fetchProjects()).resolves.toMatchObject({ source: 'network' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('una caché corrupta no sirve como stale', async () => {
    storage.setItem(CACHE_KEY, '{roto')
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(fetchProjects()).rejects.toMatchObject({ code: 'network' })
  })

  it('funciona si acceder a sessionStorage lanza', async () => {
    vi.stubGlobal('window', {
      get sessionStorage() {
        throw new DOMException('Bloqueado', 'SecurityError')
      },
    })

    await expect(fetchProjects()).resolves.toMatchObject({ source: 'network' })
    await expect(fetchProjects()).resolves.toMatchObject({ source: 'network' })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('funciona si getItem y setItem lanzan (cuota llena)', async () => {
    storage.getItem.mockImplementation(() => {
      throw new DOMException('Bloqueado', 'SecurityError')
    })
    storage.setItem.mockImplementation(() => {
      throw new DOMException('Lleno', 'QuotaExceededError')
    })

    const result = await fetchProjects()

    expect(result.source).toBe('network')
    expect(result.projects).toHaveLength(1)
  })
})

describe('stale: caché caducada y fallo', () => {
  it.each([
    ['network', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['rate_limit', async () => jsonResponse({}, { status: 429 })],
    ['http', async () => jsonResponse({}, { status: 500 })],
    ['invalid_response', async () => jsonResponse({ message: 'raro' })],
  ])('devuelve la caché antigua ante un error %s', async (code, implementation) => {
    seedCache([makeRepo()], TTL_MS + 1)
    const before = storage.getItem(CACHE_KEY)
    fetchMock.mockImplementation(implementation)

    const result = await fetchProjects()

    expect(result.source).toBe('stale')
    expect(result.projects).toHaveLength(1)
    expect(result.error).toBeInstanceOf(GitHubError)
    expect(result.error.code).toBe(code)
    expect(storage.getItem(CACHE_KEY)).toBe(before)
  })

  it('devuelve la caché antigua ante un timeout', async () => {
    seedCache([makeRepo()], TTL_MS)
    fetchMock.mockImplementation((_url, { signal }) => untilAborted(signal))

    const promise = fetchProjects()
    await vi.advanceTimersByTimeAsync(TIMEOUT_MS)

    await expect(promise).resolves.toMatchObject({
      source: 'stale',
      error: { code: 'timeout' },
    })
  })
})

describe('límite de peticiones', () => {
  const resetSeconds = NOW.getTime() / 1000 + 600
  const resetIso = '2026-06-01T10:10:00.000Z'
  const fail = (status, { headers, body = {} } = {}) => {
    fetchMock.mockResolvedValue(jsonResponse(body, { status, headers }))
    return catchError(fetchProjects())
  }

  it('429 sin cabeceras es rate_limit sin resetAt', async () => {
    const error = await fail(429)

    expect(error).toBeInstanceOf(GitHubError)
    expect(error).toMatchObject({ code: 'rate_limit', status: 429, resetAt: null })
  })

  it('429 con retry-after calcula resetAt', async () => {
    const error = await fail(429, { headers: { 'retry-after': '60' } })

    expect(error).toMatchObject({ code: 'rate_limit', resetAt: '2026-06-01T10:01:00.000Z' })
  })

  it('403 con x-ratelimit-remaining 0 usa x-ratelimit-reset', async () => {
    const error = await fail(403, {
      headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': String(resetSeconds) },
    })

    expect(error).toMatchObject({ code: 'rate_limit', status: 403, resetAt: resetIso })
  })

  it('403 con retry-after es rate_limit', async () => {
    const error = await fail(403, { headers: { 'retry-after': '120' } })

    expect(error).toMatchObject({ code: 'rate_limit', resetAt: '2026-06-01T10:02:00.000Z' })
  })

  it('retry-after tiene prioridad sobre x-ratelimit-reset', async () => {
    const error = await fail(403, {
      headers: {
        'retry-after': '30',
        'x-ratelimit-remaining': '0',
        'x-ratelimit-reset': String(resetSeconds),
      },
    })

    expect(error.resetAt).toBe('2026-06-01T10:00:30.000Z')
  })

  it.each([
    'API rate limit exceeded for 1.2.3.4.',
    'You have exceeded a secondary rate limit.',
    'You have triggered an abuse detection mechanism.',
  ])('403 con el mensaje "%s" es rate_limit', async (message) => {
    const error = await fail(403, { body: { message } })

    expect(error).toMatchObject({ code: 'rate_limit', status: 403, resetAt: null })
  })

  it.each([
    ['x-ratelimit-reset ausente', { 'x-ratelimit-remaining': '0' }],
    ['x-ratelimit-reset no numérico', { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': 'x' }],
    ['retry-after fuera de rango', { 'retry-after': '1e20' }],
  ])('con %s, resetAt es null', async (_label, headers) => {
    const error = await fail(403, { headers })

    expect(error).toMatchObject({ code: 'rate_limit', resetAt: null })
  })
})

describe('otros errores', () => {
  it('403 normal es un error http', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { message: 'Resource not accessible' },
        { status: 403, headers: { 'x-ratelimit-remaining': '42' } },
      ),
    )

    const error = await catchError(fetchProjects())

    expect(error).toBeInstanceOf(GitHubError)
    expect(error).toMatchObject({ code: 'http', status: 403, resetAt: null })
  })

  it('403 con cuerpo que no es JSON es un error http', async () => {
    fetchMock.mockResolvedValue(new Response('<html>', { status: 403 }))

    await expect(fetchProjects()).rejects.toMatchObject({ code: 'http', status: 403 })
  })

  it.each([404, 500, 502, 503])('%i es un error http', async (status) => {
    fetchMock.mockResolvedValue(jsonResponse({}, { status }))

    await expect(fetchProjects()).rejects.toMatchObject({ code: 'http', status })
  })

  it('un fallo de fetch es un error network con su causa', async () => {
    const cause = new TypeError('Failed to fetch')
    fetchMock.mockRejectedValue(cause)

    const error = await catchError(fetchProjects())

    expect(error).toBeInstanceOf(GitHubError)
    expect(error).toMatchObject({ name: 'GitHubError', code: 'network', status: null })
    expect(error.cause).toBe(cause)
  })

  it.each([
    ['un objeto', JSON.stringify({ items: [] })],
    ['null', 'null'],
    ['texto que no es JSON', '<html>'],
    ['un cuerpo vacío', ''],
  ])('invalid_response si el 200 trae %s', async (_label, body) => {
    fetchMock.mockResolvedValue(new Response(body, { status: 200 }))

    await expect(fetchProjects()).rejects.toMatchObject({ code: 'invalid_response' })
  })

  it('un error no escribe en la caché', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, { status: 500 }))

    await catchError(fetchProjects())

    expect(storage.setItem).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('timeout', () => {
  it('aborta a los 8 s y no antes', async () => {
    let requestSignal
    fetchMock.mockImplementation((_url, { signal }) => {
      requestSignal = signal
      return untilAborted(signal)
    })

    const result = catchError(fetchProjects())
    await vi.advanceTimersByTimeAsync(TIMEOUT_MS - 1)
    expect(requestSignal.aborted).toBe(false)

    await vi.advanceTimersByTimeAsync(1)

    expect(requestSignal.aborted).toBe(true)
    await expect(result).resolves.toMatchObject({ code: 'timeout' })
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it('también cubre la lectura del cuerpo', async () => {
    fetchMock.mockImplementation(async (_url, { signal }) => ({
      ok: true,
      json: () => untilAborted(signal),
    }))

    const result = catchError(fetchProjects())
    await vi.advanceTimersByTimeAsync(TIMEOUT_MS)

    await expect(result).resolves.toMatchObject({ code: 'timeout' })
  })
})

describe('cancelación', () => {
  it('con la señal ya abortada no pide ni lee la caché', async () => {
    seedCache([makeRepo()])
    storage.getItem.mockClear()

    await expect(fetchProjects({ signal: AbortSignal.abort() })).rejects.toMatchObject({
      name: 'AbortError',
    })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(storage.getItem).not.toHaveBeenCalled()
  })

  it('cancelar durante la petición lanza AbortError sin escribir caché', async () => {
    const controller = new AbortController()
    fetchMock.mockImplementation((_url, { signal }) => untilAborted(signal))

    const result = catchError(fetchProjects({ signal: controller.signal }))
    controller.abort()
    const error = await result

    expect(error.name).toBe('AbortError')
    expect(error).not.toBeInstanceOf(GitHubError)
    expect(storage.setItem).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('cancelar mientras se lee la respuesta tampoco escribe caché', async () => {
    const controller = new AbortController()
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => {
        controller.abort()
        return [makeRepo()]
      },
    })

    await expect(fetchProjects({ signal: controller.signal })).rejects.toMatchObject({
      name: 'AbortError',
    })
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it('cancelar no devuelve la caché caducada ni la modifica', async () => {
    seedCache([makeRepo()], TTL_MS + 1)
    storage.setItem.mockClear()
    const controller = new AbortController()
    fetchMock.mockImplementation((_url, { signal }) => untilAborted(signal))

    const result = catchError(fetchProjects({ signal: controller.signal }))
    controller.abort()

    await expect(result).resolves.toMatchObject({ name: 'AbortError' })
    expect(storage.setItem).not.toHaveBeenCalled()
  })
})
