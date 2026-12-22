import { describe, expect, it } from 'vitest'
import { authorizedRepos, projectTypes, typeByLanguage, typeByTopic } from '../../src/data/projectRules.js'
import en from '../../src/i18n/en.js'
import es from '../../src/i18n/es.js'
import { classifyRepo } from '../../src/services/projectMapper.js'
import {
  ALL_FILTER,
  filterProjects,
  getFilterTypes,
  getPortfolioView,
  resolveFilter,
} from '../../src/utils/portfolio.js'

const project = (id, type) => ({ id, type })
const ids = (projects) => projects.map((item) => item.id)

describe('getPortfolioView', () => {
  const error = new Error('fallo')

  it.each([
    ['carga inicial', null, null, 'loading'],
    ['estado sin definir', undefined, undefined, 'loading'],
    ['error sin datos', null, error, 'error'],
    ['respuesta vacía', [], null, 'empty'],
    ['stale vacío: datos y error a la vez', [], error, 'empty'],
    ['con proyectos', [project(1, 'java')], null, 'list'],
    ['stale: proyectos y error a la vez', [project(1, 'java')], error, 'list'],
  ])('%s', (_label, projects, currentError, view) => {
    expect(getPortfolioView({ projects, error: currentError })).toBe(view)
  })
})

describe('getFilterTypes', () => {
  it.each([null, undefined, []])('sin proyectos (%j) no hay tipos', (projects) => {
    expect(getFilterTypes(projects)).toEqual([])
  })

  it('con varios proyectos de un tipo, lo devuelve una sola vez', () => {
    const projects = [project(1, 'java'), project(2, 'java')]

    expect(getFilterTypes(projects)).toEqual(['java'])
  })

  it('con varios tipos, respeta el orden de declaración y no el de los proyectos', () => {
    const projects = Object.values(projectTypes)
      .toReversed()
      .map((type, index) => project(index, type))

    expect(getFilterTypes(projects)).toEqual(Object.values(projectTypes))
  })

  it('ignora tipos que no están declarados', () => {
    expect(getFilterTypes([project(1, 'rust'), project(2, 'other')])).toEqual(['other'])
  })
})

describe('resolveFilter', () => {
  it('conserva el tipo seleccionado si sigue presente', () => {
    expect(resolveFilter('java', ['frontend', 'java'])).toBe('java')
  })

  it('conserva "Todos"', () => {
    expect(resolveFilter(ALL_FILTER, ['java'])).toBe(ALL_FILTER)
    expect(resolveFilter(ALL_FILTER, [])).toBe(ALL_FILTER)
  })

  it.each([
    ['desaparece y quedan otros', ['frontend']],
    ['ya no hay ningún tipo', []],
  ])('vuelve a "Todos" si el tipo seleccionado %s', (_label, types) => {
    expect(resolveFilter('java', types)).toBe(ALL_FILTER)
  })

  it('al actualizarse los datos sin el tipo elegido, se muestran todos', () => {
    const before = [project(1, 'java'), project(2, 'frontend')]
    const after = [project(2, 'frontend'), project(3, 'other')]

    expect(resolveFilter('java', getFilterTypes(before))).toBe('java')
    const filter = resolveFilter('java', getFilterTypes(after))

    expect(filter).toBe(ALL_FILTER)
    expect(ids(filterProjects(after, filter))).toEqual([2, 3])
  })
})

describe('filterProjects', () => {
  const projects = [
    project(1, 'java'),
    project(2, 'frontend'),
    project(3, 'java'),
    project(4, 'other'),
  ]

  it('"Todos" devuelve todos en su orden', () => {
    expect(ids(filterProjects(projects, ALL_FILTER))).toEqual([1, 2, 3, 4])
  })

  it.each([
    ['java', [1, 3]],
    ['frontend', [2]],
    ['other', [4]],
    ['automation', []],
  ])('filtra por %s conservando el orden', (filter, expected) => {
    expect(ids(filterProjects(projects, filter))).toEqual(expected)
  })

  it('con un único tipo, ese filtro y "Todos" muestran lo mismo', () => {
    const single = [project(1, 'web-app')]
    const [type] = getFilterTypes(single)

    expect(filterProjects(single, type)).toEqual(filterProjects(single, ALL_FILTER))
  })

  it('no muta la entrada', () => {
    const snapshot = structuredClone(projects)

    filterProjects(projects, 'java')

    expect(projects).toEqual(snapshot)
  })

  it('ningún tipo se llama igual que el filtro "Todos"', () => {
    expect(Object.values(projectTypes)).not.toContain(ALL_FILTER)
  })
})

describe('claves i18n portfolio.*', () => {
  // [clave, valor] de todas las hojas de un diccionario.
  const leaves = (node, prefix) =>
    typeof node === 'object' && node !== null
      ? Object.entries(node).flatMap(([key, value]) => leaves(value, `${prefix}.${key}`))
      : [[prefix, node]]

  const esEntries = Object.fromEntries(leaves(es.portfolio, 'portfolio'))
  const enEntries = Object.fromEntries(leaves(en.portfolio, 'portfolio'))

  // Claves escritas literalmente en el código. Las de tipo se comprueban aparte.
  const sources = import.meta.glob(['../../src/**/*.{js,jsx}', '!../../src/i18n/**'], {
    query: '?raw',
    import: 'default',
    eager: true,
  })
  const usedKeys = [
    ...new Set(
      Object.values(sources).flatMap((code) =>
        [...code.matchAll(/['"`](portfolio\.[\w.-]+)['"`]/g)].map((match) => match[1]),
      ),
    ),
  ]

  it('ES y EN tienen exactamente las mismas claves', () => {
    expect(Object.keys(enEntries).sort()).toEqual(Object.keys(esEntries).sort())
  })

  describe.each([
    ['es', esEntries],
    ['en', enEntries],
  ])('en %s', (_lang, entries) => {
    it('todos los valores son texto no vacío', () => {
      const invalid = Object.entries(entries).filter(
        ([, value]) => typeof value !== 'string' || value.trim() === '',
      )

      expect(invalid).toEqual([])
    })

    it('existen todas las claves que usa el código', () => {
      // Control de que el rastreo del código encuentra algo.
      expect(usedKeys).toContain('portfolio.error.retryAt')
      expect(usedKeys.filter((key) => !Object.hasOwn(entries, key))).toEqual([])
    })

    it('hay un nombre por cada tipo de proyecto y ninguno sobrante', () => {
      const translated = Object.keys(entries).filter((key) => key.startsWith('portfolio.types.'))
      const expected = Object.values(projectTypes).map((type) => `portfolio.types.${type}`)

      expect(translated.sort()).toEqual(expected.sort())
    })

    it('solo error.retryAt tiene marcador: {time}, una vez', () => {
      const placeholders = Object.entries(entries).flatMap(([key, value]) =>
        (value.match(/\{[^}]*\}/g) ?? []).map((placeholder) => [key, placeholder]),
      )

      expect(placeholders).toEqual([['portfolio.error.retryAt', '{time}']])
    })
  })

  it('el servicio solo produce tipos declarados (y por tanto traducidos)', () => {
    const produced = [
      ...Object.keys(typeByTopic).map((topic) => classifyRepo({ topics: [topic] })),
      ...Object.keys(typeByLanguage).map((language) => classifyRepo({ language })),
      ...Object.values(authorizedRepos).flatMap((rules) => rules.type ?? []),
      classifyRepo({}),
    ]

    expect(produced.filter((type) => !Object.values(projectTypes).includes(type))).toEqual([])
  })
})
