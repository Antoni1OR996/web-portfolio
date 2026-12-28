import { afterEach, describe, expect, it, vi } from 'vitest'
import { localeFor, translate } from '../../src/i18n/index.js'
import { getPortfolioNotice, getPortfolioStatus, getPortfolioView } from '../../src/utils/portfolio.js'

// Instantes construidos a partir de la hora local para no depender de la zona horaria.
const at = (hours, minutes, seconds = 0) => new Date(2026, 5, 1, hours, minutes, seconds)
const NOW = at(10, 0).getTime()
const FUTURE = at(14, 5).toISOString()
const PAST = at(9, 0).toISOString()

const rateLimit = (resetAt) => ({ code: 'rate_limit', resetAt })
const PROJECTS = [{ id: 1, type: 'java' }]

const TEXT = {
  es: {
    loading: 'Cargando proyectos...',
    loaded: 'Proyectos cargados',
    empty: 'Todavía no hay proyectos que mostrar.',
    retrying: 'Reintentando...',
    generic: 'No se han podido cargar los proyectos.',
    stale: 'Mostrando datos guardados: no se han podido actualizar.',
    atTime: 'GitHub ha limitado temporalmente las consultas. Podrás reintentar a las 14:05.',
    later: 'GitHub ha limitado temporalmente las consultas. Inténtalo de nuevo más tarde.',
  },
  en: {
    loading: 'Loading projects...',
    loaded: 'Projects loaded',
    empty: 'There are no projects to show yet.',
    retrying: 'Retrying...',
    generic: 'Projects could not be loaded.',
    stale: 'Showing saved data: it could not be updated.',
    atTime: 'GitHub has temporarily limited requests. You can retry at 14:05.',
    later: 'GitHub has temporarily limited requests. Please try again later.',
  },
}

afterEach(() => {
  vi.useRealTimers()
})

describe.each(['es', 'en'])('mensajes del Portfolio en %s', (lang) => {
  const text = TEXT[lang]
  const t = (key) => translate(lang, key)
  const locale = localeFor(lang)

  const notice = (state) => getPortfolioNotice(state, t, locale, NOW)
  // Recorre el mismo camino que PortfolioSection: vista, aviso y estado anunciado.
  const screen = ({ projects = null, source = null, error = null, isRetrying = false }) => {
    const view = getPortfolioView({ projects, error })
    const message = notice({ view, source, error })
    return { view, notice: message, status: getPortfolioStatus({ view, isRetrying, notice: message }, t) }
  }

  describe('getPortfolioNotice', () => {
    it.each([
      ['cargando', { view: 'loading', source: null, error: null }],
      ['lista desde red', { view: 'list', source: 'network', error: null }],
      ['lista desde caché', { view: 'list', source: 'cache', error: null }],
      ['vacío desde red', { view: 'empty', source: 'network', error: null }],
      ['vacío desde caché', { view: 'empty', source: 'cache', error: null }],
    ])('no hay aviso: %s', (_label, state) => {
      expect(notice(state)).toBeNull()
    })

    it.each(['network', 'timeout', 'http', 'invalid_response'])(
      'error %s sin datos: mensaje genérico',
      (code) => {
        expect(notice({ view: 'error', source: null, error: { code } })).toBe(text.generic)
      },
    )

    it('un error sin código usa el mensaje genérico', () => {
      expect(notice({ view: 'error', source: null, error: new Error('fallo') })).toBe(text.generic)
    })

    it.each([
      ['con hora futura', FUTURE, 'atTime'],
      ['sin hora (null)', null, 'later'],
      ['sin hora (undefined)', undefined, 'later'],
      ['con hora no válida', 'pronto', 'later'],
      ['con la hora ya pasada', PAST, 'later'],
      ['con la hora exactamente actual', new Date(NOW).toISOString(), 'later'],
    ])('rate limit %s', (_label, resetAt, expected) => {
      const state = { view: 'error', source: null, error: rateLimit(resetAt) }

      expect(notice(state)).toBe(text[expected])
    })

    it.each(['list', 'empty'])('stale sin código de rate limit en vista %s', (view) => {
      const state = { view, source: 'stale', error: { code: 'network' } }

      expect(notice(state)).toBe(text.stale)
    })

    it('stale sin objeto de error', () => {
      expect(notice({ view: 'list', source: 'stale', error: null })).toBe(text.stale)
    })

    it.each([
      ['con hora futura', FUTURE, 'atTime'],
      ['sin hora', null, 'later'],
      ['con la hora ya pasada', PAST, 'later'],
    ])('stale por rate limit %s', (_label, resetAt, expected) => {
      const state = { view: 'list', source: 'stale', error: rateLimit(resetAt) }

      expect(notice(state)).toBe(`${text.stale} ${text[expected]}`)
    })

    it('sin `now` usa la hora actual', () => {
      vi.useFakeTimers()
      vi.setSystemTime(NOW)
      const state = { view: 'error', source: null, error: rateLimit(FUTURE) }

      expect(getPortfolioNotice(state, t, locale)).toBe(text.atTime)

      vi.setSystemTime(Date.parse(FUTURE) + 1)
      expect(getPortfolioNotice(state, t, locale)).toBe(text.later)
    })
  })

  describe('getPortfolioStatus', () => {
    it('carga inicial', () => {
      expect(screen({})).toEqual({ view: 'loading', notice: null, status: text.loading })
    })

    it('la carga tiene prioridad sobre el reintento', () => {
      expect(screen({ isRetrying: true }).status).toBe(text.loading)
    })

    it.each(['network', 'cache'])('lista cargada desde %s', (source) => {
      const result = screen({ projects: PROJECTS, source })

      expect(result).toEqual({ view: 'list', notice: null, status: text.loaded })
    })

    it('sin proyectos', () => {
      const result = screen({ projects: [], source: 'network' })

      expect(result).toEqual({ view: 'empty', notice: null, status: text.empty })
    })

    it('error: anuncia el propio aviso', () => {
      const result = screen({ error: { code: 'network' } })

      expect(result).toEqual({ view: 'error', notice: text.generic, status: text.generic })
    })

    it('rate limit sin datos: anuncia la hora de reintento', () => {
      expect(screen({ error: rateLimit(FUTURE) }).status).toBe(text.atTime)
    })

    it('stale con lista: aviso seguido del resultado', () => {
      const result = screen({ projects: PROJECTS, source: 'stale', error: { code: 'timeout' } })

      expect(result.status).toBe(`${text.stale} ${text.loaded}`)
    })

    it('stale vacío por rate limit', () => {
      const result = screen({ projects: [], source: 'stale', error: rateLimit(FUTURE) })

      expect(result.status).toBe(`${text.stale} ${text.atTime} ${text.empty}`)
    })

    it.each([
      ['desde error', { error: { code: 'network' } }],
      ['desde datos guardados', { projects: PROJECTS, source: 'stale', error: { code: 'network' } }],
      ['desde datos guardados vacíos', { projects: [], source: 'stale' }],
    ])('reintentando %s', (_label, state) => {
      expect(screen({ ...state, isRetrying: true }).status).toBe(text.retrying)
    })
  })
})
