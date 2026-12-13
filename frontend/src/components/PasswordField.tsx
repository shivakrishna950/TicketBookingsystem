import { useState, type InputHTMLAttributes } from 'react'
import { EyeIcon, EyeSlashIcon, LockSimpleIcon } from '@phosphor-icons/react'

interface PasswordFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  error?: string
  hint?: string
}

/** Password input with a lock icon and a show/hide toggle. */
export default function PasswordField({ id, label, error, hint, ...input }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="relative">
        <LockSimpleIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          className="input pl-10 pr-12"
          {...input}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted transition duration-300 hover:bg-subtle hover:text-fg"
          aria-label={visible ? 'Hide characters' : 'Show characters'}
        >
          {visible ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 caption-4 text-rose-600 dark:text-rose-400">
          {error}
        </p>
      ) : (
        hint && <p className="mt-2 caption-5 text-muted">{hint}</p>
      )}
    </div>
  )
}
