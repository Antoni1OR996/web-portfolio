import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  CONTACT_FIELDS,
  composeContactEmail,
  copyToClipboard,
  validateContact,
} from '../utils/contactForm.js'

const EMPTY_VALUES = { name: '', email: '', subject: '', message: '' }

// Estado del formulario. Los errores son códigos, así se traducen al cambiar de idioma.
export function useContactForm(recipient) {
  const [values, setValues] = useState(EMPTY_VALUES)
  // Campos que fallaron en un envío: se revalidan mientras se escribe.
  const [watched, setWatched] = useState([])
  // Código del aviso tras enviar: 'opening', 'copied', 'copyFailed' o null.
  const [notice, setNotice] = useState(null)
  const lastSubmit = useRef(0)

  const allErrors = validateContact(values)
  const errors = Object.fromEntries(
    watched.filter((field) => allErrors[field]).map((field) => [field, allErrors[field]]),
  )

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setNotice(null)
  }

  const handleSubmit = async (event, labels) => {
    event.preventDefault()
    const form = event.currentTarget
    const invalid = CONTACT_FIELDS.filter((field) => allErrors[field])
    const submit = ++lastSubmit.current

    // Se pinta antes de enfocar para que el lector anuncie ya el error del campo.
    flushSync(() => {
      setWatched(invalid)
      setNotice(null)
    })

    if (invalid.length > 0) {
      form.elements.namedItem(invalid[0]).focus()
      return
    }

    const { url, copyText } = composeContactEmail(recipient, values, labels)
    let result = 'opening'

    if (copyText !== null) {
      // Se copia antes de abrir el correo, mientras la página conserva el foco.
      const copied = await copyToClipboard(navigator.clipboard, copyText)
      if (submit !== lastSubmit.current) return
      result = copied ? 'copied' : 'copyFailed'
    }

    setNotice(result)
    window.location.href = url
  }

  return { values, errors, notice, handleChange, handleSubmit }
}
