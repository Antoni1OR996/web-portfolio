import { useCallback, useEffect, useRef, useState } from 'react'

// Espera antes de abrir al pasar el ratón: evita que se abra al cruzar la foto de camino a otro sitio.
const HOVER_DELAY_MS = 250

// Ampliación de la foto: con ratón se muestra al pasar por encima; al pulsar queda fija.
export function usePhotoZoom() {
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const wrapperRef = useRef(null)
  const hoverTimer = useRef(undefined)
  const isOpen = hovered || pinned

  const cancelHover = useCallback(() => clearTimeout(hoverTimer.current), [])

  const close = useCallback(() => {
    cancelHover()
    setHovered(false)
    setPinned(false)
  }, [cancelHover])

  useEffect(() => cancelHover, [cancelHover])

  useEffect(() => {
    if (!isOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      // Solo se cierra la foto: el menú móvil abierto no reacciona a la misma pulsación.
      event.stopPropagation()
      close()
    }
    const onPointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) close()
    }
    // Al cambiar entre móvil y escritorio la foto visible es otra.
    const desktop = window.matchMedia('(min-width: 64rem)')

    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('pointerdown', onPointerDown)
    desktop.addEventListener('change', close)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('pointerdown', onPointerDown)
      desktop.removeEventListener('change', close)
    }
  }, [isOpen, close])

  const wrapperProps = {
    ref: wrapperRef,
    onPointerEnter: (event) => {
      if (event.pointerType !== 'mouse') return
      cancelHover()
      hoverTimer.current = setTimeout(setHovered, HOVER_DELAY_MS, true)
    },
    onPointerLeave: (event) => {
      if (event.pointerType !== 'mouse') return
      cancelHover()
      setHovered(false)
    },
    onBlur: (event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) close()
    },
  }

  const buttonProps = {
    onClick: () => {
      if (pinned) return close()
      cancelHover()
      setPinned(true)
    },
  }

  return { isOpen, close, wrapperProps, buttonProps }
}
