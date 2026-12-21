import Section from '../ui/Section.jsx'
import { useLanguage } from '../../hooks/useLanguage.js'

export default function AboutSection() {
  const { t } = useLanguage()

  return (
    <Section id="about" as="h1" titleKey="sections.about.title">
      <p className="text-ink-muted">{t('sections.about.placeholder')}</p>
    </Section>
  )
}
