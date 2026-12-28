import { useCallback, useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import Avatar from './Avatar.jsx'
import NavLinks from './NavLinks.jsx'
import LanguageToggle from './LanguageToggle.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import { profile } from '../../data/profile.js'
import { useLanguage } from '../../hooks/useLanguage.js'

const MENU_ID = 'site-menu'

export default function SiteHeader() {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const buttonRef = useRef(null)

  const closeMenu = useCallback(() => setOpen(false), [])

  // Escape cierra el panel y devuelve el foco al botón.
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  // Al pasar a escritorio el panel pasa a ser sidebar: se restablece el estado del menú.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 64rem)')
    const onChange = (event) => {
      if (event.matches) setOpen(false)
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const Icon = open ? X : Menu

  return (
    <header>
      {/* Barra superior: solo móvil/tablet */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-base px-4 lg:hidden">
        <div className="flex items-center gap-3">
          <Avatar className="size-9" />
          <span className="font-semibold text-ink">{profile.name}</span>
        </div>
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls={MENU_ID}
          aria-label={open ? t('a11y.closeMenu') : t('a11y.openMenu')}
          onClick={() => setOpen((current) => !current)}
          className="inline-flex size-10 items-center justify-center rounded-md border border-line text-ink transition-[background-color,color] duration-200 hover:bg-surface"
        >
          <Icon aria-hidden="true" className="size-5" />
        </button>
      </div>

      {/* Panel colapsable en móvil; sidebar fija siempre visible desde lg */}
      <div
        id={MENU_ID}
        className={`fixed inset-x-0 bottom-0 top-16 z-30 flex flex-col gap-8 overflow-y-auto bg-base p-6 transition-opacity duration-200 lg:inset-y-0 lg:left-0 lg:right-auto lg:top-0 lg:w-72 lg:border-r lg:border-line lg:visible lg:opacity-100 ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <p className="text-sm text-ink-muted lg:hidden">{t('header.headline')}</p>

        <div className="hidden flex-col items-center gap-4 text-center lg:flex">
          <Avatar
            className="size-28"
            zoomClassName="left-1/2 -translate-x-1/2 origin-top"
            bridgeClassName="left-1/2 h-8 w-28 -translate-x-1/2"
          />
          <div>
            <p className="text-xl font-semibold tracking-tight">{profile.name}</p>
            <p className="mt-2 text-sm text-ink-muted">{t('header.headline')}</p>
          </div>
        </div>

        <NavLinks onNavigate={closeMenu} />

        <div className="mt-auto flex flex-wrap items-center gap-3">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
