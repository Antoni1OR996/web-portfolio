import { Send } from 'lucide-react'
import FormField from './FormField.jsx'
import { profile } from '../../data/profile.js'
import { useContactForm } from '../../hooks/useContactForm.js'
import { useLanguage } from '../../hooks/useLanguage.js'
import { countMessage, counterKey } from '../../utils/contactForm.js'

const FIELDS = [
  { name: 'name', type: 'text', autoComplete: 'name' },
  { name: 'email', type: 'email', autoComplete: 'email' },
  { name: 'subject', type: 'text', autoComplete: 'off' },
  { name: 'message', multiline: true, rows: 6, autoComplete: 'off' },
]

export default function ContactForm() {
  const { t } = useLanguage()
  const { values, errors, notice, handleChange, handleSubmit } = useContactForm(profile.email)
  const labels = { name: t('contact.fields.name'), email: t('contact.fields.email') }
  const { count, over } = countMessage(values)
  const counter = t(counterKey(over))
    .replace('{count}', count)
    .replace('{over}', over)

  return (
    <form noValidate onSubmit={(event) => handleSubmit(event, labels)} className="space-y-5">
      {FIELDS.map((field) => (
        <FormField
          key={field.name}
          id={`contact-${field.name}`}
          label={t(`contact.fields.${field.name}`)}
          error={errors.includes(field.name) ? t(`contact.errors.${field.name}`) : undefined}
          hint={field.name === 'message' ? counter : undefined}
          hintAlert={over > 0}
          value={values[field.name]}
          onChange={handleChange}
          {...field}
        />
      ))}
      <div>
        <button
          type="submit"
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-ink bg-ink px-5 py-3 font-medium text-ink-inverse transition-opacity hover:opacity-85 sm:w-auto"
        >
          <Send aria-hidden="true" className="size-4 shrink-0" />
          {t('contact.submit')}
        </button>
        <p className="mt-3 text-sm text-ink-muted">{t('contact.privacy')}</p>
        {/* La región existe siempre para que el aviso se anuncie al aparecer. */}
        <p role="status" className="mt-3 text-sm font-medium">
          {notice ? t(`contact.${notice}`) : ''}
        </p>
      </div>
    </form>
  )
}
