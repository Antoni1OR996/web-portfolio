import { useState } from 'react'
import { profile } from '../../data/profile.js'
import { useLanguage } from '../../hooks/useLanguage.js'

// `className` define el tamaño (p. ej. "size-10"). Si la imagen falla, muestra iniciales.
export default function Avatar({ className = 'size-10' }) {
  const { t } = useLanguage()
  const [failed, setFailed] = useState(false)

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
    <img
      src={profile.photo}
      alt={t('avatar.alt')}
      onError={() => setFailed(true)}
      className={`${className} shrink-0 rounded-full border border-line object-cover`}
    />
  )
}
