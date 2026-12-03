import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthForm from '../components/AuthForm'
import { useAuth } from '../context/useAuth'
import { extractErrorMessage } from '../services/api'

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = location.state?.from?.pathname || '/scrape'

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const handleLogin = async (credentials) => {
    setSubmitting(true)
    setServerError('')
    try {
      await login(credentials)
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setServerError(extractErrorMessage(error, 'Sign in failed. Check your credentials.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md py-4 sm:py-8">
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="mb-6 space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Sign in to WebScraper
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Access your URL scraper console and saved extraction archive.
          </p>
        </div>

        <AuthForm
          mode="login"
          onSubmit={handleLogin}
          submitting={submitting}
          serverError={serverError}
        />

        <p className="mt-6 border-t border-[var(--border)] pt-5 text-sm text-[var(--text-muted)]">
          Need an account?{' '}
          <Link
            to="/register"
            state={location.state}
            className="font-semibold text-[var(--accent-soft-text)] underline underline-offset-4 hover:opacity-90"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
