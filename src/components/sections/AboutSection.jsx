import Section from '../ui/Section.jsx'
import FeaturedProjects from '../ui/FeaturedProjects.jsx'
import { useLanguage } from '../../hooks/useLanguage.js'

const paragraphKeys = [
  'sections.about.intro',
  'sections.about.background',
  'sections.about.current',
]

export default function AboutSection() {
  const { t } = useLanguage()

  return (
    <Section id="about" as="h1" titleKey="sections.about.title">
      <div className="space-y-4 leading-relaxed text-ink-muted">
        {paragraphKeys.map((key) => (
          <p key={key}>{t(key)}</p>
        ))}
      </div>
      <FeaturedProjects />
    </Section>
  )
}
