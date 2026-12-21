import { useLanguage } from '../../hooks/useLanguage.js'

// `as` permite que el título de una sección sea h1 (solo "Sobre mí"); por defecto h2.
export default function Section({ id, titleKey, as: Heading = 'h2', children }) {
  const { t } = useLanguage()
  const headingId = `${id}-title`

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="border-b border-line px-6 py-16 sm:px-10 lg:min-h-screen lg:px-16 lg:py-24"
    >
      <div className="mx-auto max-w-3xl">
        <Heading id={headingId} className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {t(titleKey)}
        </Heading>
        <div className="mt-6">{children}</div>
      </div>
    </section>
  )
}
