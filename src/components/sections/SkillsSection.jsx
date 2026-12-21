import Section from '../ui/Section.jsx'
import { useLanguage } from '../../hooks/useLanguage.js'

export default function SkillsSection() {
  const { t } = useLanguage()

  return (
    <Section id="skills" titleKey="sections.skills.title">
      <p className="text-ink-muted">{t('sections.skills.placeholder')}</p>
    </Section>
  )
}
