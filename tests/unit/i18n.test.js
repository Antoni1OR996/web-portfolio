import { afterEach, describe, expect, it, vi } from 'vitest'
import en from '../../src/i18n/en.js'
import es from '../../src/i18n/es.js'
import { SUPPORTED_LANGS, translate } from '../../src/i18n/index.js'

// [clave, valor] de todas las hojas de un diccionario.
const leaves = (node, prefix = '') =>
  typeof node === 'object' && node !== null
    ? Object.entries(node).flatMap(([key, value]) =>
        leaves(value, prefix ? `${prefix}.${key}` : key),
      )
    : [[prefix, node]]

const esEntries = Object.fromEntries(leaves(es))
const enEntries = Object.fromEntries(leaves(en))
const placeholders = (value) => (value.match(/\{[^}]*\}/g) ?? []).sort()

// Claves escritas literalmente en el código (las compuestas con ${} no se rastrean).
const sources = import.meta.glob(['../../src/**/*.{js,jsx}', '!../../src/i18n/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
})
const literalKey = new RegExp(`['"\`]((?:${Object.keys(es).join('|')})\\.[\\w.-]+)['"\`]`, 'g')
const usedKeys = [
  ...new Set(
    Object.values(sources).flatMap((code) =>
      [...code.matchAll(literalKey)].map((match) => match[1]),
    ),
  ),
]

describe('paridad de los diccionarios ES/EN', () => {
  it('tienen exactamente las mismas claves y en el mismo orden', () => {
    expect(Object.keys(enEntries)).toEqual(Object.keys(esEntries))
  })

  it.each([
    ['es', esEntries],
    ['en', enEntries],
  ])('en %s todos los valores son texto no vacío y sin espacios sobrantes', (_lang, entries) => {
    const invalid = Object.entries(entries).filter(
      ([, value]) => typeof value !== 'string' || value === '' || value !== value.trim(),
    )

    expect(invalid).toEqual([])
  })

  it('cada clave usa los mismos marcadores en los dos idiomas', () => {
    const different = Object.keys(esEntries).filter(
      (key) => placeholders(esEntries[key]).join() !== placeholders(enEntries[key]).join(),
    )

    expect(different).toEqual([])
  })

  it('existen en ambos idiomas las claves literales que usa el código', () => {
    // Control de que el rastreo encuentra algo.
    expect(usedKeys).toEqual(expect.arrayContaining(['avatar.zoom', 'contact.counterOver']))
    expect(usedKeys.filter((key) => !Object.hasOwn(esEntries, key))).toEqual([])
    expect(usedKeys.filter((key) => !Object.hasOwn(enEntries, key))).toEqual([])
  })
})

describe('meta.title y meta.description', () => {
  it.each([
    ['es', es],
    ['en', en],
  ])('en %s identifican al autor y caben en un resultado de búsqueda', (lang, dictionary) => {
    const { title, description } = dictionary.meta

    expect(translate(lang, 'meta.title')).toBe(title)
    expect(translate(lang, 'meta.description')).toBe(description)
    expect(title).toContain('Antoni Orengo')
    expect(title).toContain('Full-Stack Developer')
    expect(title.length).toBeLessThanOrEqual(60)
    expect(description).toContain('Antoni Orengo')
    expect(description.length).toBeGreaterThanOrEqual(70)
    expect(description.length).toBeLessThanOrEqual(160)
  })

  it('la descripción está traducida', () => {
    expect(en.meta.description).not.toBe(es.meta.description)
  })
})

describe('translate', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it.each(SUPPORTED_LANGS)('en %s resuelve claves anidadas', (lang) => {
    expect(translate(lang, 'sections.about.title')).toBe({ es: 'Sobre mí', en: 'About me' }[lang])
  })

  it.each(['no.existe', 'sections.about', 'meta.title.length'])(
    'devuelve la propia clave si %j no es un texto',
    (key) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

      expect(translate('en', key)).toBe(key)
      expect(warn).toHaveBeenCalledTimes(1)
    },
  )

  it('con un idioma no soportado cae a español', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    expect(translate('fr', 'sections.about.title')).toBe('Sobre mí')
  })
})
