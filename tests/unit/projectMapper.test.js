import { describe, expect, it } from 'vitest'
import { profile } from '../../src/data/profile.js'
import {
  authorizedRepos,
  projectTypes,
  typeByLanguage,
  typeByTopic,
} from '../../src/data/projectRules.js'
import en from '../../src/i18n/en.js'
import es from '../../src/i18n/es.js'
import {
  classifyRepo,
  isGitHubUrl,
  isVisibleRepo,
  mapReposToProjects,
  pickRepoFields,
} from '../../src/services/projectMapper.js'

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

const lookup = (dictionary, key) =>
  key.split('.').reduce((node, part) => node?.[part], dictionary)

describe('lista blanca', () => {
  it('contiene solo el repositorio autorizado', () => {
    expect(Object.keys(authorizedRepos)).toEqual([AUTHORIZED])
  })

  it('muestra el autorizado y oculta los demás', () => {
    const repos = [
      makeRepo({ id: 1 }),
      makeRepo({ id: 2, name: 'repo-nuevo' }),
      makeRepo({ id: 3, name: `${AUTHORIZED}-v2` }),
      makeRepo({ id: 4, name: 'creador-etiquetas-alimentarias' }),
    ]

    expect(mapReposToProjects(repos).map((project) => project.id)).toEqual([1])
  })

  it('no distingue mayúsculas y conserva el nombre que devuelve GitHub', () => {
    const name = 'Creador-Etiquetas-ALIMENTARIAS-Cliente'
    const [project] = mapReposToProjects([makeRepo({ name })])

    expect(project.name).toBe(name)
    expect(project.nameKey).toBe(authorizedRepos[AUTHORIZED].nameKey)
    expect(project.summaryKey).toBe(authorizedRepos[AUTHORIZED].summaryKey)
  })

  it.each([undefined, null, 42, '', 'toString', '__proto__', 'constructor'])(
    'descarta el nombre %j',
    (name) => {
      expect(isVisibleRepo(makeRepo({ name }))).toBe(false)
    },
  )

  it('no falla si el repositorio es null o undefined', () => {
    expect(isVisibleRepo(null)).toBe(false)
    expect(isVisibleRepo(undefined)).toBe(false)
  })
})

describe('filtros de visibilidad', () => {
  it.each(['fork', 'archived', 'disabled'])('excluye un autorizado marcado como %s', (flag) => {
    expect(mapReposToProjects([makeRepo({ [flag]: true })])).toEqual([])
  })

  it('un autorizado con size 0 sí aparece', () => {
    expect(mapReposToProjects([makeRepo({ size: 0 })])).toHaveLength(1)
  })

  it.each([
    ['http', 'http://github.com/a/b'],
    ['otro dominio', 'https://example.com/a/b'],
    ['subdominio', 'https://gist.github.com/a/b'],
    ['dominio con sufijo engañoso', 'https://github.com.evil.test/a/b'],
    ['github.com en la ruta', 'https://evil.test/github.com/a'],
    ['javascript:', 'javascript:alert(1)'],
    ['credenciales', 'https://user:pass@github.com/a/b'],
    ['solo usuario', 'https://user@github.com/a/b'],
    ['puerto ajeno', 'https://github.com:8443/a/b'],
    ['relativa', '/a/b'],
    ['vacía', ''],
    ['null', null],
    ['undefined', undefined],
    ['número', 7],
  ])('descarta una URL no válida: %s', (_label, url) => {
    expect(isGitHubUrl(url)).toBe(false)
    expect(mapReposToProjects([makeRepo({ html_url: url })])).toEqual([])
  })

  it('acepta una URL https de github.com', () => {
    expect(isGitHubUrl('https://github.com/Antoni1OR996/x')).toBe(true)
    expect(isGitHubUrl('https://github.com:443/Antoni1OR996/x')).toBe(true)
  })

  it.each([undefined, null, '', 'ayer', '2026-13-45T00:00:00Z', 1_700_000_000_000])(
    'descarta el pushed_at %j',
    (pushedAt) => {
      expect(mapReposToProjects([makeRepo({ pushed_at: pushedAt })])).toEqual([])
    },
  )
})

describe('normalización y orden', () => {
  const allowList = { uno: {}, dos: {}, tres: {} }

  it('devuelve exactamente los campos del contrato', () => {
    const [project] = mapReposToProjects([
      makeRepo({ id: 99, description: '  Con espacios  ', size: 10, private: false }),
    ])

    expect(project).toStrictEqual({
      id: 99,
      name: AUTHORIZED,
      nameKey: 'featured.foodLabels.name',
      summaryKey: 'portfolio.summaries.foodLabels',
      description: 'Con espacios',
      updatedAt: '2026-05-10T12:00:00.000Z',
      url: `https://github.com/Antoni1OR996/${AUTHORIZED}`,
      author: 'Antoni Orengo',
      type: projectTypes.webApp,
    })
    expect(project.author).toBe(profile.name)
  })

  it.each([undefined, null, '', '   ', 5])('convierte la descripción %j en null', (description) => {
    expect(mapReposToProjects([makeRepo({ description })])[0].description).toBeNull()
  })

  it('sin claves propias usa null en nameKey y summaryKey', () => {
    const [project] = mapReposToProjects([makeRepo({ name: 'uno' })], allowList)

    expect(project.nameKey).toBeNull()
    expect(project.summaryKey).toBeNull()
  })

  it('ordena por pushed_at de más reciente a más antiguo sin mutar la entrada', () => {
    const repos = [
      makeRepo({ id: 1, name: 'uno', pushed_at: '2025-01-01T00:00:00Z' }),
      // En hora UTC es 2026-02-28T23:00: queda por detrás del id 3.
      makeRepo({ id: 2, name: 'dos', pushed_at: '2026-03-01T01:00:00+02:00' }),
      makeRepo({ id: 3, name: 'tres', pushed_at: '2026-03-01T00:00:00Z' }),
    ]
    const snapshot = structuredClone(repos)

    const projects = mapReposToProjects(repos, allowList)

    expect(projects.map((project) => project.id)).toEqual([3, 2, 1])
    expect(projects[1].updatedAt).toBe('2026-02-28T23:00:00.000Z')
    expect(repos).toEqual(snapshot)
  })

  it('devuelve una lista vacía si no hay repositorios', () => {
    expect(mapReposToProjects([])).toEqual([])
  })

  it('pickRepoFields conserva solo los campos usados', () => {
    const picked = pickRepoFields(
      makeRepo({ size: 0, owner: { login: 'x' }, permissions: { admin: true } }),
    )

    expect(Object.keys(picked).sort()).toEqual(
      [
        'archived',
        'description',
        'disabled',
        'fork',
        'html_url',
        'id',
        'language',
        'name',
        'pushed_at',
        'topics',
      ].sort(),
    )
  })
})

describe('clasificación por tipo', () => {
  it('el mapa local manda sobre topics y lenguaje', () => {
    const repo = makeRepo({ topics: ['n8n'], language: 'PHP' })

    expect(classifyRepo(repo, { type: projectTypes.java })).toBe(projectTypes.java)
  })

  it('el ajuste type de la lista blanca llega al proyecto', () => {
    const [project] = mapReposToProjects([makeRepo({ topics: ['n8n'] })], {
      [AUTHORIZED]: { type: projectTypes.java },
    })

    expect(project.type).toBe(projectTypes.java)
  })

  it('los topics mandan sobre el lenguaje', () => {
    expect(classifyRepo(makeRepo({ topics: ['php', 'ai'], language: 'PHP' }), {})).toBe(
      projectTypes.automation,
    )
  })

  it.each(Object.entries(typeByTopic))('topic %s -> %s', (topic, type) => {
    expect(classifyRepo(makeRepo({ topics: [topic], language: null }))).toBe(type)
  })

  it.each(Object.entries(typeByLanguage))('lenguaje %s -> %s', (language, type) => {
    expect(classifyRepo(makeRepo({ language, topics: ['sin-regla'] }))).toBe(type)
  })

  it.each([
    [null, []],
    [undefined, undefined],
    ['Rust', null],
    ['toString', 'n8n'],
    ['constructor', ['constructor', 'toString']],
  ])('lenguaje %j y topics %j -> other', (language, topics) => {
    expect(classifyRepo(makeRepo({ language, topics }))).toBe(projectTypes.other)
  })
})

describe('claves i18n de la lista blanca', () => {
  const keys = Object.values(authorizedRepos)
    .flatMap((rules) => [rules.nameKey, rules.summaryKey])
    .filter(Boolean)

  it('hay claves que comprobar', () => {
    expect(keys.length).toBeGreaterThan(0)
  })

  describe.each([
    ['es', es],
    ['en', en],
  ])('en %s', (_lang, dictionary) => {
    it.each(keys)('existe %s con texto', (key) => {
      const value = lookup(dictionary, key)

      expect(typeof value).toBe('string')
      expect(value.trim()).not.toBe('')
    })
  })
})
