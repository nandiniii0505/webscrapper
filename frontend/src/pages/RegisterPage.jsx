import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthForm from '../components/AuthForm'
import { useAuth } from '../context/useAuth'
import { extractErrorMessage } from '../services/api'

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = location.state?.from?.pathname || '/scrape'

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const handleRegister = async (payload) => {
    setSubmitting(true)
    setServerError('')
    try {
      await register(payload)
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setServerError(extractErrorMessage(error, 'Account registration failed.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md py-4 sm:py-8">
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="mb-6 space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Create an account
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Register to run page extractions and manage your saved archive.
          </p>
        </div>

        <AuthForm
          mode="register"
          onSubmit={handleRegister}
          submitting={submitting}
          serverError={serverError}
        />

        <p className="mt-6 border-t border-[var(--border)] pt-5 text-sm text-[var(--text-muted)]">
          Already registered?{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold text-[var(--accent-soft-text)] underline underline-offset-4 hover:opacity-90"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
