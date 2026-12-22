import { afterEach, describe, expect, it, vi } from 'vitest'
import { localeFor } from '../../src/i18n/index.js'
import { formatDate, formatRetryTime } from '../../src/utils/format.js'

// Las fechas se muestran en la zona horaria del visitante. Para no depender de la
// del equipo, los instantes se construyen a partir de la hora local.
const local = (year, month, day, hours = 12, minutes = 0) =>
  new Date(year, month - 1, day, hours, minutes).toISOString()

const ES = localeFor('es')
const EN = localeFor('en')

afterEach(() => {
  vi.useRealTimers()
})

describe('formatDate', () => {
  it('usa es-ES y en-GB según el idioma', () => {
    expect([ES, EN]).toEqual(['es-ES', 'en-GB'])
  })

  it.each([
    [local(2026, 5, 10), '10 de mayo de 2026', '10 May 2026'],
    [local(2026, 1, 1, 0, 0), '1 de enero de 2026', '1 January 2026'],
    [local(2025, 12, 31, 23, 59), '31 de diciembre de 2025', '31 December 2025'],
    [local(2028, 2, 29), '29 de febrero de 2028', '29 February 2028'],
  ])('formatea %s en los dos idiomas', (iso, spanish, english) => {
    expect(formatDate(iso, ES)).toBe(spanish)
    expect(formatDate(iso, EN)).toBe(english)
  })

  // El servicio descarta antes los repositorios sin una fecha válida.
  it.each([undefined, '', 'ayer', '2026-13-45T00:00:00Z'])(
    'con la fecha no válida %j lanza RangeError',
    (value) => {
      expect(() => formatDate(value, ES)).toThrow(RangeError)
    },
  )
})

describe('formatRetryTime', () => {
  const now = Date.parse(local(2026, 6, 1, 10, 0))

  it.each([ES, EN])('devuelve la hora de un resetAt futuro en %s', (locale) => {
    expect(formatRetryTime(local(2026, 6, 1, 14, 5), locale, now)).toBe('14:05')
  })

  it('aplica el formato de hora de cada locale', () => {
    const resetAt = local(2026, 6, 2, 9, 5)

    expect(formatRetryTime(resetAt, ES, now)).toBe('9:05')
    expect(formatRetryTime(resetAt, EN, now)).toBe('09:05')
  })

  it.each([null, undefined, '', 'pronto', '2026-13-45T00:00:00Z', 'Invalid Date'])(
    'devuelve null con el resetAt no válido %j',
    (resetAt) => {
      expect(formatRetryTime(resetAt, ES, now)).toBeNull()
    },
  )

  it.each([
    ['muy pasado', local(2000, 1, 1)],
    ['un minuto antes', local(2026, 6, 1, 9, 59)],
    ['justo ahora', local(2026, 6, 1, 10, 0)],
  ])('devuelve null con un resetAt %s', (_label, resetAt) => {
    expect(formatRetryTime(resetAt, ES, now)).toBeNull()
  })

  it('un milisegundo en el futuro ya cuenta como futuro', () => {
    const resetAt = new Date(now + 1).toISOString()

    expect(formatRetryTime(resetAt, ES, now)).toBe('10:01')
  })

  it.each([
    ['un minuto exacto no cambia', 0, 0, '10:30'],
    ['con segundos sube al minuto siguiente', 1, 0, '10:31'],
    ['con milisegundos sube al minuto siguiente', 0, 1, '10:31'],
  ])('%s', (_label, seconds, ms, expected) => {
    const resetAt = new Date(2026, 5, 1, 10, 30, seconds, ms).toISOString()

    expect(formatRetryTime(resetAt, ES, now)).toBe(expected)
  })

  it('el redondeo pasa a la hora siguiente', () => {
    const resetAt = new Date(2026, 5, 1, 10, 59, 30).toISOString()

    expect(formatRetryTime(resetAt, ES, now)).toBe('11:00')
  })

  it('sin `now` compara con la hora actual', () => {
    vi.useFakeTimers()
    vi.setSystemTime(now)
    const resetAt = local(2026, 6, 1, 10, 30)

    expect(formatRetryTime(resetAt, ES)).toBe('10:30')

    vi.setSystemTime(Date.parse(resetAt))
    expect(formatRetryTime(resetAt, ES)).toBeNull()
  })
})
