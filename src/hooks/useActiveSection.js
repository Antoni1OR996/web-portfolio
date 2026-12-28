import { useEffect, useState } from 'react'

// Margen para redondeos de la posición de scroll con zoom.
const END_TOLERANCE_PX = 2

function isAtPageEnd() {
  const { scrollHeight, clientHeight } = document.documentElement
  return window.scrollY > 0 && window.scrollY + clientHeight >= scrollHeight - END_TOLERANCE_PX
}

// Devuelve el id de la sección que cruza la franja central del viewport o, al llegar
// al final de la página, el de la última (puede no alcanzar nunca esa franja).
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0])
  const key = ids.join('|')

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined

    const elements = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter(Boolean)
    if (elements.length === 0) return undefined

    let crossing = elements[0].id
    const update = () => setActive(isAtPageEnd() ? elements.at(-1).id : crossing)

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) crossing = visible.target.id
        update()
      },
      { rootMargin: '-35% 0px -60% 0px' },
    )
    elements.forEach((element) => observer.observe(element))

    // Cambios de altura del contenido (p. ej. al cargar o filtrar proyectos).
    const resizeObserver =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    resizeObserver?.observe(document.body)

    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)

    return () => {
      observer.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [key])

  return active
}
