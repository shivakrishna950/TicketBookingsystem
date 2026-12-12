import { useState, type FormEvent } from 'react'
import type { z } from 'zod'
import { fieldErrors } from '../lib/authSchemas'

/**
 * Minimal form state backed by a zod schema.
 * Errors appear after the first submit and then update live as the user types.
 */
export function useZodForm<Schema extends z.ZodType<Record<string, unknown>, Record<string, string>>>(
  schema: Schema,
  initial: z.input<Schema>,
) {
  type Values = z.input<Schema>
  const [values, setValues] = useState<Values>(initial)
  const [submitted, setSubmitted] = useState(false)

  const result = schema.safeParse(values)
  const errors = (submitted && !result.success ? fieldErrors(result.error) : {}) as Partial<Record<keyof Values, string>>

  /** Props for an input bound to one field, including accessible error wiring. */
  const field = (name: keyof Values & string) => ({
    id: name,
    name,
    value: values[name] as string,
    onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [name]: e.target.value })),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })

  /** Validates, then calls onValid with the parsed (trimmed, normalised) values. */
  const handleSubmit = (onValid: (data: z.output<Schema>) => void | Promise<void>) => (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (result.success) return onValid(result.data)
  }

  return { values, errors, field, handleSubmit }
}
