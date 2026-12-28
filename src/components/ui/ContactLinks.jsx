import { BriefcaseBusiness, CodeXml, Mail } from 'lucide-react'
import { profile } from '../../data/profile.js'
import { useLanguage } from '../../hooks/useLanguage.js'

const [mailUser, mailDomain] = profile.email.split('@')

// El correo muestra la dirección; <wbr> permite partirla por la arroba en pantallas estrechas.
const EMAIL_TEXT = (
  <>
    {mailUser}
    <wbr />@{mailDomain}
  </>
)

const LINKS = [
  { id: 'email', text: EMAIL_TEXT, href: `mailto:${profile.email}`, Icon: Mail },
  { id: 'linkedin', labelKey: 'contact.links.linkedin', href: profile.linkedin, Icon: BriefcaseBusiness, external: true },
  { id: 'github', labelKey: 'contact.links.github', href: profile.github, Icon: CodeXml, external: true },
]

export default function ContactLinks() {
  const { t } = useLanguage()

  return (
    <div>
      <h3 className="text-lg font-semibold">{t('contact.links.title')}</h3>
      <ul role="list" className="mt-4 flex flex-wrap gap-3">
        {LINKS.map(({ id, labelKey, text, href, Icon, external }) => (
          <li key={id} className="max-w-full">
            <a
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="inline-flex max-w-full items-center gap-2 rounded-md border border-line px-4 py-2.5 text-sm font-medium transition-[border-color] hover:border-ink"
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span className="min-w-0 wrap-anywhere">{text ?? t(labelKey)}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
