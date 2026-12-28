import { CircleAlert } from 'lucide-react'

// Campo con etiqueta visible y error asociado. `multiline` pinta un textarea.
export default function FormField({ id, label, error, hint, hintAlert, multiline = false, ...props }) {
  const Control = multiline ? 'textarea' : 'input'
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ')

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <Control
        id={id}
        required
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy || undefined}
        className="mt-2 block w-full rounded-md border border-ink-muted bg-surface px-3 py-2.5 text-[1rem] text-ink aria-invalid:border-2 aria-invalid:border-ink"
        {...props}
      />
      {hint && (
        <p id={hintId} className={`mt-2 text-sm ${hintAlert ? 'font-medium text-ink' : 'text-ink-muted'}`}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-2 flex items-start gap-2 text-sm font-medium">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}
