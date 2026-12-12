import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Loader2, Mail } from 'lucide-react'
import { useAuth } from '../context/auth-context'
import { loginSchema } from '../lib/authSchemas'
import { useZodForm } from '../hooks/useZodForm'
import AuthLayout from '../components/AuthLayout'
import TextField from '../components/TextField'
import PasswordField from '../components/PasswordField'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { errors, field, handleSubmit } = useZodForm(loginSchema, { email: '', password: '' })
  const [serverError, setServerError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Return the user to the page they originally asked for.
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/'

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setSubmitting(true)
    setServerError(null)
    try {
      await login(email, password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setServerError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to discover and book your next event.">
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com" icon={<Mail />} error={errors.email} {...field('email')} />
        <PasswordField label="Password" autoComplete="current-password" placeholder="Your password" error={errors.password} {...field('password')} />
        {serverError && (
          <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300">
            {serverError}
          </p>
        )}
        <button type="submit" className="btn-primary group w-full py-3 text-base" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitting ? 'Logging in…' : 'Log in'}
          {!submitting && <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />}
        </button>
      </form>
      <p className="text-center text-sm text-muted">
        New to Eventra?{' '}
        <Link to="/register" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
