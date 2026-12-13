import type { InputHTMLAttributes, ReactNode } from 'react'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  error?: string
  hint?: string
  icon?: ReactNode
}

/** Labelled input with an optional leading icon and an error message linked for screen readers. */
export default function TextField({ id, label, error, hint, icon, className = '', ...input }: TextFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted [&>svg]:h-4 [&>svg]:w-4">{icon}</span>}
        <input id={id} className={`input ${icon ? 'pl-10' : ''} ${className}`} {...input} />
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
