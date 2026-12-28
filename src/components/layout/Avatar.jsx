import { useState } from 'react'
import { profile } from '../../data/profile.js'
import { useLanguage } from '../../hooks/useLanguage.js'
import { usePhotoZoom } from '../../hooks/usePhotoZoom.js'

// La foto original es de 512x512.
const PHOTO_SIZE = 512

// `className` define el tamaño (p. ej. "size-10"), `zoomClassName` la posición de la copia
// ampliada y `bridgeClassName` el paso invisible hasta ella (ancho de la foto).
// Si la imagen falla, muestra iniciales sin botón.
export default function Avatar({
  className = 'size-10',
  zoomClassName = 'left-0 origin-top-left',
  bridgeClassName = 'left-0 h-28 w-9',
}) {
  const { t } = useLanguage()
  const [failed, setFailed] = useState(false)
  const { isOpen, close, wrapperProps, buttonProps } = usePhotoZoom()

  if (failed) {
    return (
      <span
        role="img"
        aria-label={t('avatar.alt')}
        className={`${className} inline-flex shrink-0 items-center justify-center rounded-full border border-line bg-raised text-sm font-semibold text-ink`}
      >
        {profile.initials}
      </span>
    )
  }

  return (
    <div {...wrapperProps} className="relative inline-flex shrink-0">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label={t('avatar.zoom')}
        className="cursor-pointer rounded-full"
        {...buttonProps}
      >
        <img
          src={profile.photo}
          alt={t('avatar.alt')}
          width={PHOTO_SIZE}
          height={PHOTO_SIZE}
          onError={() => setFailed(true)}
          className={`${className} rounded-full border border-line object-cover`}
        />
      </button>
      {/* Copia decorativa: pulsarla la cierra (preventDefault evita quitar el foco al botón).
          Es redonda para que las esquinas no capturen clics. */}
      <div
        aria-hidden="true"
        onMouseDown={(event) => event.preventDefault()}
        onClick={close}
        className={`absolute top-full z-10 cursor-pointer rounded-full pt-2 transition-[opacity,scale,visibility] duration-200 motion-reduce:scale-100 ${zoomClassName} ${
          isOpen ? 'visible scale-100 opacity-100' : 'invisible scale-95 opacity-0'
        }`}
      >
        {/* Al ser redonda queda un hueco bajo la foto; este tramo permite cruzarlo con el ratón. */}
        <span className={`absolute top-0 pointer-coarse:hidden ${bridgeClassName}`} />
        <img
          src={profile.photo}
          alt=""
          width={PHOTO_SIZE}
          height={PHOTO_SIZE}
          className="relative size-56 max-w-none rounded-full border border-ink bg-base object-cover lg:size-60"
        />
      </div>
    </div>
  )
}
