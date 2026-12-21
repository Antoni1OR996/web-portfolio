import Section from '../ui/Section.jsx'
import { useLanguage } from '../../hooks/useLanguage.js'

export default function PortfolioSection() {
  const { t } = useLanguage()

  return (
    <Section id="portfolio" titleKey="sections.portfolio.title">
      <p className="text-ink-muted">{t('sections.portfolio.placeholder')}</p>
    </Section>
  )
}
