import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRightIcon, EnvelopeSimpleIcon, UserIcon } from '@phosphor-icons/react'
import { useAuth } from '../context/auth-context'
import { registerSchema } from '../lib/authSchemas'
import { useZodForm } from '../hooks/useZodForm'
import AuthLayout from '../components/AuthLayout'
import TextField from '../components/TextField'
import PasswordField from '../components/PasswordField'
import SlowServerHint from '../components/SlowServerHint'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const { errors, field, handleSubmit } = useZodForm(registerSchema, { name: '', email: '', password: '', confirm: '' })
  const [serverError, setServerError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    setSubmitting(true)
    setServerError(null)
    try {
      await register(name, email, password)
      navigate('/events', { replace: true })
    } catch (err) {
      setServerError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <AuthLayout title="Create your account" subtitle="Free to join. All we need is your name, email and a password.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <TextField label="Full name" autoComplete="name" placeholder="Asha Rao" icon={<UserIcon />} error={errors.name} {...field('name')} />
        <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com" icon={<EnvelopeSimpleIcon />} error={errors.email} {...field('email')} />
        <PasswordField label="Password" autoComplete="new-password" placeholder="At least 8 characters" hint="At least 8 characters." error={errors.password} {...field('password')} />
        <PasswordField label="Confirm password" autoComplete="new-password" placeholder="Repeat your password" error={errors.confirm} {...field('confirm')} />
        {serverError && (
          <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 body-6 text-rose-700 dark:text-rose-300">
            {serverError}
          </p>
        )}
        <button type="submit" className="btn-primary group w-full" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
          {!submitting && <ArrowRightIcon className="h-4 w-4 transition duration-300 group-hover:translate-x-0.5" weight="bold" />}
        </button>
        <SlowServerHint busy={submitting} />
      </form>
      <p className="text-center body-6 text-muted">
        Already have an account?{' '}
        <Link to="/login" className="body-4 text-accent hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}
