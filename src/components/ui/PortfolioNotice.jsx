import { ExternalLink, RotateCw } from 'lucide-react'
import { profile } from '../../data/profile.js'
import { useLanguage } from '../../hooks/useLanguage.js'

// Aviso de estado: texto, reintento opcional y enlace opcional al perfil de GitHub.
export default function PortfolioNotice({ message, onRetry, isRetrying, showProfileLink }) {
  const { t } = useLanguage()

  return (
    <div className="rounded-lg border border-line p-5 text-sm break-words">
      <p className="leading-relaxed text-ink-muted">{message}</p>
      {(onRetry || showProfileLink) && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          {onRetry && (
            // aria-disabled en vez de disabled para no perder el foco al reintentar.
            <button
              type="button"
              aria-disabled={isRetrying}
              onClick={isRetrying ? undefined : onRetry}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line px-3 py-2 font-medium transition-[border-color] hover:border-ink aria-disabled:cursor-progress aria-disabled:text-ink-muted"
            >
              <RotateCw aria-hidden="true" className="size-4 shrink-0" />
              {t(isRetrying ? 'portfolio.retrying' : 'portfolio.retry')}
            </button>
          )}
          {showProfileLink && (
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 py-2 font-medium underline underline-offset-4"
            >
              {t('portfolio.profileLink')}
              <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
            </a>
          )}
        </div>
      )}
    </div>
  )
}
