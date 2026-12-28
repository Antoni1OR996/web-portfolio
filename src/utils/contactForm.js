// Lógica pura del formulario de contacto: normalizar, validar y construir el mailto.
export const CONTACT_FIELDS = ['name', 'email', 'subject', 'message']

const LIMITS = {
  name: { min: 2, max: 80 },
  email: { max: 254 },
  subject: { min: 3, max: 120 },
  message: { min: 10, max: 2000 },
}

const LINE_BREAKS = /[\r\n\u2028\u2029]+/g
// Parte local: sin puntos en los extremos ni seguidos.
// Dominio: etiquetas de letras, números y guiones, sin guion al principio ni al final.
const EMAIL_PATTERN =
  /^[^\s@.]+(?:\.[^\s@.]+)*@(?:[\p{L}\p{N}](?:[\p{L}\p{M}\p{N}-]*[\p{L}\p{M}\p{N}])?\.)+[\p{L}\p{N}](?:[\p{L}\p{M}\p{N}-]*[\p{L}\p{M}\p{N}])?$/u

export function normalizeContact(values) {
  const clean = (field) => String(values?.[field] ?? '').trim()

  return {
    name: clean('name'),
    email: clean('email'),
    subject: clean('subject'),
    message: clean('message').replace(/\r\n?/g, '\n'),
  }
}

// Devuelve los campos no válidos en el orden del formulario; vacío si todo es válido.
export function validateContact(values) {
  const data = normalizeContact(values)

  return CONTACT_FIELDS.filter((field) => {
    const value = data[field]
    const { min = 0, max } = LIMITS[field]
    const badLength = value.length < min || value.length > max
    const badBreak = field !== 'message' && value.search(LINE_BREAKS) !== -1
    const badEmail = field === 'email' && !EMAIL_PATTERN.test(value)

    return badLength || badBreak || badEmail
  })
}

// Cuenta el mensaje igual que la validación: recortado y con los saltos unificados.
export function countMessage(values) {
  const count = normalizeContact(values).message.length

  return { count, over: Math.max(0, count - LIMITS.message.max) }
}

// Clave i18n del contador según cuántos caracteres sobran.
export function counterKey(over) {
  if (over === 0) return 'contact.counter'
  return over === 1 ? 'contact.counterOverOne' : 'contact.counterOver'
}

// encodeURIComponent lanza URIError ante un surrogate suelto.
const encode = (text) => encodeURIComponent(text.replace(/\p{Surrogate}/gu, '\uFFFD'))
const singleLine = (text) => text.replace(LINE_BREAKS, ' ')

// Algunos clientes y navegadores fallan con URLs mailto más largas.
export const MAILTO_MAX_LENGTH = 1900

// `labels` aporta las etiquetas traducidas del cuerpo: { name, email }.
function buildBody(values, labels) {
  const { name, email, message } = normalizeContact(values)

  return (
    [
      `${labels.name}: ${singleLine(name)}`,
      `${labels.email}: ${singleLine(email)}`,
      '',
      message,
    ]
      .join('\n')
      // RFC 6068: los saltos de línea del cuerpo van como CRLF.
      .replace(/\n/g, '\r\n')
  )
}

export function buildMailto(recipient, values, labels) {
  const { subject } = normalizeContact(values)
  const body = buildBody(values, labels)

  return `mailto:${recipient}?subject=${encode(singleLine(subject))}&body=${encode(body)}`
}

// Mailto solo con asunto; este se recorta (por caracteres completos) si no cabe.
function buildShortMailto(recipient, subject) {
  const characters = Array.from(singleLine(subject))
  const toUrl = () => `mailto:${recipient}?subject=${encode(characters.join(''))}`

  while (characters.length > 0 && toUrl().length > MAILTO_MAX_LENGTH) characters.pop()

  return toUrl()
}

// Si el mailto completo no cabe, el cuerpo se devuelve aparte para copiarlo entero.
export function composeContactEmail(recipient, values, labels) {
  const url = buildMailto(recipient, values, labels)
  if (url.length <= MAILTO_MAX_LENGTH) return { url, copyText: null }

  return {
    url: buildShortMailto(recipient, normalizeContact(values).subject),
    copyText: buildBody(values, labels),
  }
}

// Nunca lanza. El límite de espera evita que caduque el gesto del usuario
// antes de abrir el mailto.
export async function copyToClipboard(clipboard, text, timeoutMs = 1000) {
  if (!clipboard?.writeText) return false

  let timer
  const timeout = new Promise((resolve) => {
    timer = setTimeout(resolve, timeoutMs, false)
  })

  try {
    return await Promise.race([clipboard.writeText(text).then(() => true), timeout])
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}
