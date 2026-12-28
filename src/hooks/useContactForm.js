import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  composeContactEmail,
  copyToClipboard,
  validateContact,
} from '../utils/contactForm.js'

const EMPTY_VALUES = { name: '', email: '', subject: '', message: '' }
// Margen para que la región de estado quede vacía y el aviso repetido se vuelva a anunciar.
const NOTICE_DELAY_MS = 100

// Estado del formulario. Los errores son nombres de campo, así se traducen al cambiar de idioma.
export function useContactForm(recipient) {
  const [values, setValues] = useState(EMPTY_VALUES)
  // Campos que fallaron en un envío: se revalidan mientras se escribe.
  const [watched, setWatched] = useState([])
  // Código del aviso tras enviar: 'opening', 'copied', 'copyFailed' o null.
  const [notice, setNotice] = useState(null)
  const lastSubmit = useRef(0)
  const noticeTimer = useRef(undefined)

  const invalid = validateContact(values)
  const errors = watched.filter((field) => invalid.includes(field))

  // Al desmontar se descarta cualquier envío o aviso pendiente.
  useEffect(
    () => () => {
      lastSubmit.current += 1
      clearTimeout(noticeTimer.current)
    },
    [],
  )

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    clearTimeout(noticeTimer.current)
    setNotice(null)
  }

  const handleSubmit = async (event, labels) => {
    event.preventDefault()
    const form = event.currentTarget
    const submit = ++lastSubmit.current
    clearTimeout(noticeTimer.current)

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

    window.location.href = url
    noticeTimer.current = setTimeout(setNotice, NOTICE_DELAY_MS, result)
  }

  return { values, errors, notice, handleChange, handleSubmit }
}
