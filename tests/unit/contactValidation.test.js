import { describe, expect, it } from 'vitest'
import en from '../../src/i18n/en.js'
import es from '../../src/i18n/es.js'
import { CONTACT_FIELDS, countMessage, validateContact } from '../../src/utils/contactForm.js'

const contact = (overrides = {}) => ({
  name: 'Ana Pérez',
  email: 'ana@example.com',
  subject: 'Propuesta de trabajo',
  message: 'Hola, me gustaría hablar contigo.',
  ...overrides,
})

describe('validación de email endurecida', () => {
  it.each([
    ['punto doble en el dominio', 'a@b..com'],
    ['punto doble antes del TLD', 'ana@sub.example..com'],
    ['punto doble en la parte local', 'ana..perez@example.com'],
    ['punto inicial en la parte local', '.ana@example.com'],
    ['punto final en la parte local', 'ana.@example.com'],
    ['parte local que es solo un punto', '.@example.com'],
    ['punto inicial en el dominio', 'ana@.example.com'],
    ['punto final en el dominio', 'ana@example.com.'],
    ['guion inicial en la primera etiqueta', 'ana@-example.com'],
    ['guion final en la primera etiqueta', 'ana@example-.com'],
    ['guion inicial en una etiqueta intermedia', 'ana@sub.-example.com'],
    ['guion final en una etiqueta intermedia', 'ana@sub-.example.com'],
    ['guion inicial en el TLD', 'ana@example.-com'],
    ['guion final en el TLD', 'ana@example.com-'],
    ['etiqueta formada solo por un guion', 'ana@-.com'],
    ['guion bajo en el dominio', 'ana@exam_ple.com'],
    ['exclamación en el dominio', 'ana@exam!ple.com'],
    ['más en el TLD', 'ana@example.c+m'],
    ['apóstrofo en el dominio', "ana@o'brien.com"],
    ['barra al final', 'ana@example.com/'],
    ['punto y coma al final', 'ana@example.com;'],
    ['corchetes de IP literal', 'ana@[127.0.0.1]'],
    ['emoji en el dominio', 'ana@\u{1F4A5}.com'],
    ['formato con nombre', 'Ana <ana@example.com>'],
  ])('rechaza %s: %j', (_label, email) => {
    expect(validateContact(contact({ email }))).toEqual(['email'])
  })

  it.each([
    ['acentos en la parte local', 'josé@dominio.es'],
    ['eñe en local y dominio', 'ñoño@correo.españa'],
    ['diéresis en el dominio', 'ana@münchen.de'],
    ['acento descompuesto (NFD) en la parte local', 'jose\u0301@example.com'],
    ['acento descompuesto (NFD) en el dominio', 'ana@jose\u0301.com'],
    ['alias con +', 'ana+trabajo@example.com'],
    ['apóstrofo recto', "o'brien@example.ie"],
    ['apóstrofo tipográfico', 'o\u2019brien@example.ie'],
    ['varios puntos separados', 'ana.maria.perez@example.com'],
    ['guion bajo y guion en la parte local', 'ana_maria-perez@example.com'],
    ['subdominios', 'ana@correo.alumnos.upv.es'],
    ['guiones interiores en el dominio', 'ana@mi-empresa.co-op.example.com'],
    ['dígitos en el dominio', 'ana@3m.com'],
    ['dominio en punycode', 'ana@xn--e1afmkfd.xn--p1ai'],
  ])('admite %s: %j', (_label, email) => {
    expect(validateContact(contact({ email }))).toEqual([])
  })
})

describe('validateContact devuelve una lista', () => {
  it('es un array nuevo en cada llamada', () => {
    const first = validateContact({})
    const second = validateContact({})

    expect(Array.isArray(first)).toBe(true)
    expect(first).not.toBe(second)
    expect(first).not.toBe(CONTACT_FIELDS)
  })

  it('sigue el orden del formulario y no el de las claves de entrada', () => {
    const values = { message: '', subject: '', email: '', name: '' }

    expect(validateContact(values)).toEqual(['name', 'email', 'subject', 'message'])
  })

  it('solo incluye los campos que fallan', () => {
    const values = contact({ email: 'ana@b..com', message: 'corto' })

    expect(validateContact(values)).toEqual(['email', 'message'])
  })

  it('no repite un campo que incumple varias reglas', () => {
    const email = `${'a'.repeat(300)}..@-x`

    expect(validateContact(contact({ email }))).toEqual(['email'])
  })
})

describe('countMessage', () => {
  const count = (message) => countMessage({ message })

  it.each([undefined, null, {}, { message: '' }, { message: ' \n\t ' }])(
    'con %j cuenta cero',
    (values) => {
      expect(countMessage(values)).toEqual({ count: 0, over: 0 })
    },
  )

  it('no cuenta los espacios ni saltos de los extremos', () => {
    expect(count('  \n\n hola mundo \t\r\n ')).toEqual({ count: 10, over: 0 })
  })

  it('cuenta los espacios y saltos interiores', () => {
    expect(count('a  b\n\nc')).toEqual({ count: 7, over: 0 })
  })

  it.each([
    ['LF', 'ab\ncd'],
    ['CR', 'ab\rcd'],
    ['CRLF', 'ab\r\ncd'],
  ])('cuenta un salto %s como un carácter', (_label, message) => {
    expect(count(message).count).toBe(5)
  })

  it.each([
    [1999, 0],
    [2000, 0],
    [2001, 1],
    [2500, 500],
  ])('con %i caracteres sobran %i', (length, over) => {
    expect(count('x'.repeat(length))).toEqual({ count: length, over })
  })

  it('el exceso se calcula después de recortar', () => {
    expect(count(`   ${'x'.repeat(2000)}   `)).toEqual({ count: 2000, over: 0 })
  })

  it.each([
    ['vacío', ''],
    ['bajo el mínimo', 'x'.repeat(9)],
    ['en el mínimo', 'x'.repeat(10)],
    ['corto pero relleno de espacios', `     ${'x'.repeat(9)}     `],
    ['en el máximo', 'x'.repeat(2000)],
    ['sobre el máximo', 'x'.repeat(2001)],
    ['en el máximo con CRLF', `${'x'.repeat(999)}\r\n${'y'.repeat(1000)}`],
    ['en el máximo con emojis (2 unidades cada uno)', '\u{1F680}'.repeat(1000)],
    ['sobre el máximo con emojis', '\u{1F680}'.repeat(1001)],
  ])('coincide con la validación: %s', (_label, message) => {
    const { count: length, over } = count(message)
    const rejected = validateContact(contact({ message })).includes('message')

    expect(rejected).toBe(length < 10 || over > 0)
  })
})

describe('plantillas del contador', () => {
  // Misma sustitución que hace ContactForm.jsx.
  const render = (dictionary, message) => {
    const { count, over } = countMessage({ message })
    return dictionary.contact[over > 0 ? 'counterOver' : 'counter']
      .replace('{count}', count)
      .replace('{over}', over)
  }
  const placeholders = (text) => text.match(/\{[^}]*\}/g)

  it.each([
    ['es', es],
    ['en', en],
  ])('en %s cada marcador aparece una sola vez', (_lang, dictionary) => {
    expect(placeholders(dictionary.contact.counter)).toEqual(['{count}'])
    expect(placeholders(dictionary.contact.counterOver)).toEqual(['{count}', '{over}'])
  })

  it.each([
    ['es', es, '  hola  ', '4 / 2000 caracteres'],
    ['en', en, '  hola  ', '4 / 2000 characters'],
    ['es', es, 'x'.repeat(2000), '2000 / 2000 caracteres'],
    ['en', en, 'x'.repeat(2000), '2000 / 2000 characters'],
    ['es', es, 'x'.repeat(2012), '2012 / 2000 caracteres: sobran 12'],
    ['en', en, 'x'.repeat(2012), '2012 / 2000 characters: 12 over'],
  ])('en %s compone el texto sin marcadores sueltos (caso %#)', (_lang, dictionary, message, text) => {
    expect(render(dictionary, message)).toBe(text)
  })
})
