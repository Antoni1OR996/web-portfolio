import { describe, expect, it } from 'vitest'
import en from '../../src/i18n/en.js'
import es from '../../src/i18n/es.js'
import {
  CONTACT_FIELDS,
  MAILTO_MAX_LENGTH,
  buildMailto,
  composeContactEmail,
  copyToClipboard,
  countMessage,
  counterKey,
  normalizeContact,
  validateContact,
} from '../../src/utils/contactForm.js'

const RECIPIENT = 'destino@example.com'
const LINE_BREAKS = [
  ['LF', '\n'],
  ['CR', '\r'],
  ['CRLF', '\r\n'],
  ['U+2028', '\u2028'],
  ['U+2029', '\u2029'],
]

const contact = (overrides = {}) => ({
  name: 'Ana Pérez',
  email: 'ana@example.com',
  subject: 'Propuesta de trabajo',
  message: 'Hola, me gustaría hablar contigo.',
  ...overrides,
})

const labelsFor = (dictionary) => ({
  name: dictionary.contact.fields.name,
  email: dictionary.contact.fields.email,
})

const mailto = (overrides, dictionary = es) =>
  buildMailto(RECIPIENT, contact(overrides), labelsFor(dictionary))

// Separa el mailto como lo haría un cliente de correo (RFC 6068: '+' no es un espacio).
function parseMailto(href) {
  const [, recipient, query] = href.match(/^mailto:([^?]*)\?(.*)$/s)
  const params = query.split('&').map((pair) => pair.split('='))

  return {
    recipient,
    keys: params.map(([key]) => key),
    ...Object.fromEntries(params.map(([key, value]) => [key, decodeURIComponent(value)])),
  }
}

// Un email sintácticamente válido con exactamente `length` caracteres.
const emailOfLength = (length) => `${'a'.repeat(length - '@example.com'.length)}@example.com`

describe('normalizeContact', () => {
  it('recorta espacios, tabuladores y saltos de línea en los extremos de los cuatro campos', () => {
    expect(
      normalizeContact({
        name: '  Ana  ',
        email: '\tana@example.com\n',
        subject: '\r\n Hola \u00A0',
        message: '\n\n  Mensaje de prueba  \n\n',
      }),
    ).toEqual({
      name: 'Ana',
      email: 'ana@example.com',
      subject: 'Hola',
      message: 'Mensaje de prueba',
    })
  })

  it('conserva los espacios y saltos de línea interiores del mensaje', () => {
    const { message } = normalizeContact(contact({ message: 'uno  dos\n\n  tres' }))

    expect(message).toBe('uno  dos\n\n  tres')
  })

  it('unifica CRLF y CR del mensaje en LF', () => {
    const { message } = normalizeContact(contact({ message: 'a\r\nb\rc\nd' }))

    expect(message).toBe('a\nb\nc\nd')
  })

  it.each([undefined, null, {}])('con %j devuelve los cuatro campos vacíos', (values) => {
    expect(normalizeContact(values)).toEqual({ name: '', email: '', subject: '', message: '' })
  })

  it('descarta campos ajenos al formulario y no muta la entrada', () => {
    const values = Object.freeze(contact({ name: '  Ana  ', cc: 'otro@example.com' }))

    expect(Object.keys(normalizeContact(values))).toEqual(CONTACT_FIELDS)
    expect(values.name).toBe('  Ana  ')
  })
})

describe('validateContact', () => {
  it('no devuelve errores con datos válidos', () => {
    expect(validateContact(contact())).toEqual([])
  })

  it.each([undefined, null, {}])('con %j marca los cuatro campos', (values) => {
    expect(validateContact(values)).toEqual(CONTACT_FIELDS)
  })

  it.each([
    ['name', 1, false],
    ['name', 2, true],
    ['name', 80, true],
    ['name', 81, false],
    ['subject', 2, false],
    ['subject', 3, true],
    ['subject', 120, true],
    ['subject', 121, false],
    ['message', 9, false],
    ['message', 10, true],
    ['message', 2000, true],
    ['message', 2001, false],
  ])('%s de %i caracteres: válido = %s', (field, length, valid) => {
    const errors = validateContact(contact({ [field]: 'x'.repeat(length) }))

    expect(errors).toEqual(valid ? [] : [field])
  })

  it.each([
    ['name', 2, 80],
    ['subject', 3, 120],
    ['message', 10, 2000],
  ])('%s mide la longitud después de recortar (%i a %i)', (field, min, max) => {
    const padded = (length) => contact({ [field]: `   ${'x'.repeat(length)}   ` })

    expect(validateContact(padded(min))).toEqual([])
    expect(validateContact(padded(max))).toEqual([])
    expect(validateContact(padded(min - 1))).toEqual([field])
    expect(validateContact(padded(max + 1))).toEqual([field])
  })

  it('cuenta cada CRLF del mensaje como un solo carácter', () => {
    const message = `${'x'.repeat(999)}\r\n${'y'.repeat(1000)}`

    expect(validateContact(contact({ message }))).toEqual([])
  })

  it.each([
    'ana@example.com',
    'ana.perez+portfolio@sub.example.co.uk',
    "o'brien@example.ie",
    'josé@dominio.es',
    'a@b.co',
    '  ana@example.com  ',
  ])('acepta el email %j', (email) => {
    expect(validateContact(contact({ email }))).toEqual([])
  })

  it.each([
    '',
    'ana',
    'ana@',
    '@example.com',
    'ana@example',
    'ana@.com',
    'ana@example.',
    'ana@@example.com',
    'ana@uno@example.com',
    'ana perez@example.com',
    'ana@exa mple.com',
    'ana@example.com\nBcc: otro@example.com',
    'ana@example.com,otro@example.com',
  ])('rechaza el email %j', (email) => {
    expect(validateContact(contact({ email }))).toEqual(['email'])
  })

  it('acepta un email de 254 caracteres y rechaza uno de 255', () => {
    expect(emailOfLength(254)).toHaveLength(254)
    expect(validateContact(contact({ email: emailOfLength(254) }))).toEqual([])
    expect(validateContact(contact({ email: emailOfLength(255) }))).toEqual(['email'])
  })

  describe.each(['name', 'subject'])('saltos de línea en %s', (field) => {
    it.each(LINE_BREAKS)('rechaza un %s interior', (_label, lineBreak) => {
      const value = `Hola${lineBreak}mundo`

      expect(validateContact(contact({ [field]: value }))).toEqual([field])
    })

    it('tolera los de los extremos porque se recortan', () => {
      expect(validateContact(contact({ [field]: '\r\nHola mundo\u2028' }))).toEqual([])
    })

    // search() y replace() comparten una regex con flag global.
    it('da el mismo resultado en llamadas consecutivas', () => {
      const values = contact({ [field]: 'Hola\nmundo' })
      buildMailto(RECIPIENT, values, labelsFor(es))

      expect(validateContact(values)).toEqual([field])
      expect(validateContact(values)).toEqual([field])
    })
  })

  it('permite saltos de línea en el mensaje', () => {
    const message = 'Primera línea\nSegunda\r\nTercera\u2028Cuarta'

    expect(validateContact(contact({ message }))).toEqual([])
  })

  it.each(CONTACT_FIELDS)('rechaza %s formado solo por espacios en blanco', (field) => {
    const blank = ' \t\n\r\u00A0\u2028'.repeat(5)

    expect(validateContact(contact({ [field]: blank }))).toEqual([field])
  })
})

describe('contador del mensaje', () => {
  it.each([
    [0, 0, 'contact.counter'],
    [2000, 0, 'contact.counter'],
    [2001, 1, 'contact.counterOverOne'],
    [2002, 2, 'contact.counterOver'],
  ])('con %i caracteres sobran %i y usa %s', (length, over, key) => {
    const result = countMessage({ message: `  ${'x'.repeat(length)}  ` })

    expect(result).toEqual({ count: length, over })
    expect(counterKey(result.over)).toBe(key)
  })

  it('usa "sobra" en singular y "sobran" en plural', () => {
    expect(es.contact.counterOverOne).toContain('sobra {over}')
    expect(es.contact.counterOver).toContain('sobran {over}')
    expect(en.contact.counterOverOne).toBe(en.contact.counterOver)
  })
})

describe('buildMailto', () => {
  it('dirige el correo al destinatario y solo define asunto y cuerpo', () => {
    const parsed = parseMailto(mailto())

    expect(parsed.recipient).toBe(RECIPIENT)
    expect(parsed.keys).toEqual(['subject', 'body'])
    expect(parsed.subject).toBe('Propuesta de trabajo')
  })

  it.each([
    ['es', es, 'Nombre', 'Correo electrónico'],
    ['en', en, 'Name', 'Email'],
  ])('compone el cuerpo con las etiquetas en %s', (_lang, dictionary, name, email) => {
    const parsed = parseMailto(mailto({ message: 'Primera línea\nSegunda línea' }, dictionary))

    expect(parsed.body).toBe(
      `${name}: Ana Pérez\r\n${email}: ana@example.com\r\n\r\nPrimera línea\r\nSegunda línea`,
    )
  })

  it('normaliza los valores antes de componer el correo', () => {
    const parsed = parseMailto(mailto({ subject: '  Hola  ', message: '  Un mensaje largo  ' }))

    expect(parsed.subject).toBe('Hola')
    expect(parsed.body.endsWith('\r\n\r\nUn mensaje largo')).toBe(true)
  })

  it('envía todos los saltos del cuerpo como CRLF, sin CR ni LF sueltos', () => {
    const { body } = parseMailto(mailto({ message: 'a\r\nb\rc\nd\n\ne' }))

    expect(body.endsWith('a\r\nb\r\nc\r\nd\r\n\r\ne')).toBe(true)
    expect(body.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/)
  })

  it.each([
    ['&', '%26'],
    ['?', '%3F'],
    ['#', '%23'],
    ['%', '%25'],
    ['=', '%3D'],
    ['+', '%2B'],
    [' ', '%20'],
    ['é', '%C3%A9'],
    ['ñ', '%C3%B1'],
    ['€', '%E2%82%AC'],
    ['🚀', '%F0%9F%9A%80'],
  ])('codifica %j como %s en asunto y cuerpo', (character, encoded) => {
    const text = `antes${character}después del todo`
    const href = mailto({ subject: text, message: text })
    const parsed = parseMailto(href)

    expect(href).toContain(`subject=antes${encoded}despu`)
    expect(parsed.keys).toEqual(['subject', 'body'])
    expect(parsed.subject).toBe(text)
    expect(parsed.body.endsWith(text)).toBe(true)
  })

  it('no vuelve a interpretar secuencias ya codificadas que escriba el visitante', () => {
    const text = '100% %0D%0ABcc:otro@example.com %26'
    const parsed = parseMailto(mailto({ subject: text, message: text }))

    expect(parsed.subject).toBe(text)
    expect(parsed.body.endsWith(text)).toBe(true)
  })

  it('conserva emojis compuestos (ZWJ, banderas, modificadores de tono)', () => {
    const text = 'Equipo 👩‍💻 🇪🇸 👍🏽'
    const parsed = parseMailto(mailto({ name: text, subject: text, message: text }))

    expect(parsed.subject).toBe(text)
    expect(parsed.body).toContain(`Nombre: ${text}\r\n`)
  })

  it.each(['name', 'subject', 'message'])(
    'sustituye un surrogate suelto en %s en lugar de lanzar URIError',
    (field) => {
      const values = { [field]: 'texto \uD800 roto \uDC00 final' }

      expect(() => mailto(values)).not.toThrow()
      expect(decodeURIComponent(mailto(values))).toContain('texto \uFFFD roto \uFFFD final')
    },
  )

  describe.each(['name', 'email', 'subject'])('inyección de cabeceras por %s', (field) => {
    const payloads = [
      'x&cc=intruso@example.com',
      'x&bcc=intruso@example.com',
      'x?to=intruso@example.com',
      'x%0D%0ABcc: intruso@example.com',
      'x#fragmento',
      ...LINE_BREAKS.map(([, lineBreak]) => `x${lineBreak}Bcc: intruso@example.com`),
    ]

    it.each(payloads)('neutraliza %j', (payload) => {
      const href = mailto({ [field]: payload })
      const parsed = parseMailto(href)

      expect(href).not.toMatch(/[\s#]/)
      expect(href.split('?')).toHaveLength(2)
      expect(href.split('&')).toHaveLength(2)
      expect(parsed.recipient).toBe(RECIPIENT)
      expect(parsed.keys).toEqual(['subject', 'body'])
      expect(parsed.subject).not.toMatch(/[\r\n\u2028\u2029]/)
      // Nombre y email no pueden añadir líneas: cabecera de 2 líneas, hueco y mensaje.
      expect(parsed.body.split('\r\n')).toHaveLength(4)
    })
  })

  it('tampoco permite añadir parámetros desde el mensaje', () => {
    const message = 'Hola\n&cc=intruso@example.com\r\nbcc: intruso@example.com'
    const href = mailto({ message })

    expect(href).not.toMatch(/\s/)
    expect(parseMailto(href).keys).toEqual(['subject', 'body'])
  })

  it.each([
    ['ASCII', 'a'],
    ['acentuados', 'á'],
  ])('no trunca un mensaje de 2000 caracteres %s', (_label, character) => {
    const message = character.repeat(2000)

    expect(parseMailto(mailto({ message })).body.endsWith(`\r\n\r\n${message}`)).toBe(true)
  })
})

describe('composeContactEmail', () => {
  const compose = (overrides) => composeContactEmail(RECIPIENT, contact(overrides), labelsFor(es))
  // Mensaje ASCII con el que el mailto completo mide exactamente `length`.
  const messageForUrlLength = (length) => 'x'.repeat(length - mailto({ message: '' }).length)

  it('usa el mailto completo hasta el límite incluido', () => {
    const message = messageForUrlLength(MAILTO_MAX_LENGTH)
    const { url, copyText } = compose({ message })

    expect(url).toHaveLength(MAILTO_MAX_LENGTH)
    expect(url).toBe(mailto({ message }))
    expect(copyText).toBeNull()
  })

  it('por encima del límite deja solo destinatario y asunto', () => {
    const message = messageForUrlLength(MAILTO_MAX_LENGTH + 1)
    const { url, copyText } = compose({ message })
    const parsed = parseMailto(url)

    expect(parsed.recipient).toBe(RECIPIENT)
    expect(parsed.keys).toEqual(['subject'])
    expect(parsed.subject).toBe('Propuesta de trabajo')
    expect(copyText).toBe(parseMailto(mailto({ message })).body)
  })

  it('copia nombre, correo y el mensaje entero sin truncar', () => {
    const message = `${'ñ'.repeat(1000)}\n${'🚀'.repeat(499)}`
    const { copyText } = compose({ message })

    expect(copyText).toBe(
      `Nombre: Ana Pérez\r\nCorreo electrónico: ana@example.com\r\n\r\n${message.replace('\n', '\r\n')}`,
    )
  })

  it('el asunto válido más costoso de codificar cabe entero', () => {
    const subject = '€'.repeat(120)
    const { url } = compose({ subject, message: 'ñ'.repeat(2000) })

    expect(url.length).toBeLessThanOrEqual(MAILTO_MAX_LENGTH)
    expect(parseMailto(url).subject).toBe(subject)
  })

  it('recorta un asunto desmesurado sin partir caracteres ni tocar el cuerpo', () => {
    const message = 'Mensaje que no se toca.'
    const { url, copyText } = compose({ subject: '🚀'.repeat(400), message })

    expect(url.length).toBeLessThanOrEqual(MAILTO_MAX_LENGTH)
    expect(parseMailto(url).subject).toMatch(/^(?:🚀)+$/u)
    expect(copyText.endsWith(message)).toBe(true)
  })
})

describe('copyToClipboard', () => {
  it('escribe el texto y devuelve true', async () => {
    const written = []
    const clipboard = { writeText: async (text) => written.push(text) }

    await expect(copyToClipboard(clipboard, 'hola')).resolves.toBe(true)
    expect(written).toEqual(['hola'])
  })

  it.each([undefined, null, {}])('sin portapapeles (%j) devuelve false', async (clipboard) => {
    await expect(copyToClipboard(clipboard, 'hola')).resolves.toBe(false)
  })

  it.each([
    ['rechaza', () => Promise.reject(new Error('denegado'))],
    [
      'lanza',
      () => {
        throw new Error('denegado')
      },
    ],
    ['no responde', () => new Promise(() => {})],
  ])('devuelve false si writeText %s', async (_label, writeText) => {
    await expect(copyToClipboard({ writeText }, 'hola', 10)).resolves.toBe(false)
  })
})

describe('textos ES/EN del formulario y del pie', () => {
  const read = (dictionary, key) => key.split('.').reduce((node, part) => node?.[part], dictionary)
  const leafKeys = (node, prefix) =>
    Object.entries(node).flatMap(([key, value]) =>
      typeof value === 'object' ? leafKeys(value, `${prefix}.${key}`) : [`${prefix}.${key}`],
    )

  const newKeys = [
    'contact.intro',
    'contact.required',
    ...CONTACT_FIELDS.map((field) => `contact.fields.${field}`),
    ...CONTACT_FIELDS.map((field) => `contact.errors.${field}`),
    'contact.counter',
    'contact.counterOverOne',
    'contact.counterOver',
    'contact.submit',
    'contact.opening',
    'contact.copied',
    'contact.copyFailed',
    'contact.privacy',
    'contact.links.title',
    'contact.links.linkedin',
    'contact.links.github',
    'footer.downloadCv',
  ]

  it.each(newKeys)('%s existe en ES y en EN', (key) => {
    for (const dictionary of [es, en]) {
      expect(read(dictionary, key)).toEqual(expect.any(String))
      expect(read(dictionary, key).trim()).not.toBe('')
    }
  })

  it.each(['contact', 'footer'])('el bloque %s tiene las mismas claves en ambos idiomas', (block) => {
    expect(leafKeys(es[block], block)).toEqual(leafKeys(en[block], block))
  })

  it('el bloque contact y footer no tiene claves sin cubrir por esta lista', () => {
    const declared = [...leafKeys(es.contact, 'contact'), ...leafKeys(es.footer, 'footer')]

    expect(declared.toSorted()).toEqual(newKeys.toSorted())
  })

  it('los textos en EN están traducidos (salvo nombres de marca)', () => {
    const brands = ['contact.links.linkedin', 'contact.links.github']

    for (const key of newKeys.filter((item) => !brands.includes(item))) {
      expect(read(en, key), key).not.toBe(read(es, key))
    }
  })

  it('cada código de error que produce validateContact tiene traducción', () => {
    const codes = validateContact({})

    expect(codes).toHaveLength(CONTACT_FIELDS.length)
    for (const code of codes) {
      expect(es.contact.errors[code], `es: ${code}`).toBeTruthy()
      expect(en.contact.errors[code], `en: ${code}`).toBeTruthy()
    }
  })

  it.each([
    ['name', ['2', '80']],
    ['subject', ['3', '120']],
    ['message', ['10', '2000']],
  ])('el error de %s anuncia los límites reales en ambos idiomas', (field, limits) => {
    expect(es.contact.errors[field].match(/\d+/g)).toEqual(limits)
    expect(en.contact.errors[field].match(/\d+/g)).toEqual(limits)
  })
})
