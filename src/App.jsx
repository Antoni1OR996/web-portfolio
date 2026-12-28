import SiteHeader from './components/layout/SiteHeader.jsx'
import AboutSection from './components/sections/AboutSection.jsx'
import SkillsSection from './components/sections/SkillsSection.jsx'
import PortfolioSection from './components/sections/PortfolioSection.jsx'
import ContactSection from './components/sections/ContactSection.jsx'
import SiteFooter from './components/layout/SiteFooter.jsx'
import { useLanguage } from './hooks/useLanguage.js'

export default function App() {
  const { t } = useLanguage()

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-inverse"
      >
        {t('a11y.skipToContent')}
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="pt-16 focus:outline-none! lg:ml-72 lg:pt-0">
        <AboutSection />
        <SkillsSection />
        <PortfolioSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  )
}
