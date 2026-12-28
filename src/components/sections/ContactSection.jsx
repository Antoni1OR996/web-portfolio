import Section from '../ui/Section.jsx'
import ContactForm from '../ui/ContactForm.jsx'
import ContactLinks from '../ui/ContactLinks.jsx'
import { useLanguage } from '../../hooks/useLanguage.js'

export default function ContactSection() {
  const { t } = useLanguage()

  return (
    <Section id="contact" titleKey="sections.contact.title">
      <div className="space-y-8">
        <div>
          <p className="leading-relaxed text-ink-muted">{t('contact.intro')}</p>
          <p className="mt-2 text-sm text-ink-muted">{t('contact.required')}</p>
        </div>
        <ContactForm />
        <ContactLinks />
      </div>
    </Section>
  )
}
