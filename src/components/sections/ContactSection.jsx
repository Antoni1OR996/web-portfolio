import Section from '../ui/Section.jsx'
import { useLanguage } from '../../hooks/useLanguage.js'

export default function ContactSection() {
  const { t } = useLanguage()

  return (
    <Section id="contact" titleKey="sections.contact.title">
      <p className="text-ink-muted">{t('sections.contact.placeholder')}</p>
    </Section>
  )
}
