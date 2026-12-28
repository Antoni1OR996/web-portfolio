import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import es from '../../src/i18n/es.js'

const file = (path) => new URL(`../../${path}`, import.meta.url)
const read = (path) => readFileSync(file(path), 'utf8')

const html = read('index.html').replace(/<!--[\s\S]*?-->/g, '')
const tags = html.match(/<(?:meta|link)\b[^>]*>/g) ?? []
const attribute = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1]
// `content` de la etiqueta meta con ese `name` o `property`.
const metaContent = (key) =>
  tags
    .filter((tag) => attribute(tag, 'name') === key || attribute(tag, 'property') === key)
    .map((tag) => attribute(tag, 'content'))

describe('index.html', () => {
  // Sin dominio definitivo, estas etiquetas apuntarían a una URL inventada.
  it.each([
    ['og:url', /og:url/i],
    ['og:image', /og:image/i],
    ['canonical', /rel\s*=\s*["']?canonical/i],
  ])('no lleva %s', (_label, pattern) => {
    expect(html).not.toMatch(pattern)
  })

  it('el título coincide con meta.title en ES', () => {
    expect(html).toContain(`<title>${es.meta.title}</title>`)
  })

  it.each(['description', 'og:description', 'twitter:description'])(
    '%s aparece una vez y coincide con meta.description en ES',
    (key) => {
      expect(metaContent(key)).toEqual([es.meta.description])
    },
  )

  it.each(['og:title', 'twitter:title'])(
    '%s aparece una vez y coincide con meta.title en ES',
    (key) => {
      expect(metaContent(key)).toEqual([es.meta.title])
    },
  )

  it('declara el idioma por defecto', () => {
    expect(html).toMatch(/<html\b[^>]*\blang="es"/)
    expect(metaContent('og:locale')).toEqual(['es_ES'])
  })
})

describe('public/robots.txt', () => {
  it('existe', () => {
    expect(existsSync(file('public/robots.txt'))).toBe(true)
  })

  it('permite rastrear todo el sitio', () => {
    const lines = read('public/robots.txt').split(/\r?\n/).filter(Boolean)

    expect(lines).toEqual(['User-agent: *', 'Allow: /'])
  })
})
