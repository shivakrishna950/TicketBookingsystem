import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Loader2, Mail, User } from 'lucide-react'
import { useAuth } from '../context/auth-context'
import { registerSchema } from '../lib/authSchemas'
import { useZodForm } from '../hooks/useZodForm'
import AuthLayout from '../components/AuthLayout'
import TextField from '../components/TextField'
import PasswordField from '../components/PasswordField'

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
      navigate('/', { replace: true })
    } catch (err) {
      setServerError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute. No credit card needed.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <TextField label="Full name" autoComplete="name" placeholder="Asha Rao" icon={<User />} error={errors.name} {...field('name')} />
        <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com" icon={<Mail />} error={errors.email} {...field('email')} />
        <PasswordField label="Password" autoComplete="new-password" placeholder="At least 8 characters" hint="At least 8 characters." error={errors.password} {...field('password')} />
        <PasswordField label="Confirm password" autoComplete="new-password" placeholder="Repeat your password" error={errors.confirm} {...field('confirm')} />
        {serverError && (
          <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300">
            {serverError}
          </p>
        )}
        <button type="submit" className="btn-primary group w-full py-3 text-base" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitting ? 'Creating account…' : 'Create account'}
          {!submitting && <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />}
        </button>
      </form>
      <p className="text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}
