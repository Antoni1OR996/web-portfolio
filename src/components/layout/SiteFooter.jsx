import { Download } from 'lucide-react'
import { profile } from '../../data/profile.js'
import { useLanguage } from '../../hooks/useLanguage.js'

export default function SiteFooter() {
  const { t } = useLanguage()

  return (
    <footer className="px-6 py-10 sm:px-10 lg:ml-72 lg:px-16">
      <div className="mx-auto max-w-3xl">
        <a
          href={profile.cv}
          download
          className="inline-flex items-center gap-2 rounded-md border border-ink px-5 py-3 font-medium transition-[background-color,color] hover:bg-ink hover:text-ink-inverse"
        >
          <Download aria-hidden="true" className="size-4 shrink-0" />
          {t('footer.downloadCv')}
        </a>
      </div>
    </footer>
  )
}
