import { useState } from 'react'

export default function AuthForm({
  mode,
  onSubmit,
  submitting,
  serverError,
}) {
  const isRegister = mode === 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [validationError, setValidationError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    setValidationError('')

    const trimmedEmail = email.trim()
    const trimmedName = name.trim()

    if (isRegister && trimmedName.length < 2) {
      setValidationError('Enter your full name (at least 2 characters).')
      return
    }

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setValidationError('Enter a valid email address.')
      return
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters.')
      return
    }

    onSubmit(
      isRegister
        ? { name: trimmedName, email: trimmedEmail, password }
        : { email: trimmedEmail, password },
    )
  }

  const activeError = validationError || serverError

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {activeError && (
        <div
          role="alert"
          className="rounded-md border border-[var(--danger-border)] bg-[var(--danger-bg)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
        >
          {activeError}
        </div>
      )}

      {isRegister && (
        <div className="space-y-1.5">
          <label htmlFor="auth-name" className="block text-sm font-medium text-[var(--text)]">
            Name
          </label>
          <input
            id="auth-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            className="min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
          />
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="auth-email" className="block text-sm font-medium text-[var(--text)]">
          Email address
        </label>
        <input
          id="auth-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@domain.com"
          className="min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="auth-password" className="block text-sm font-medium text-[var(--text)]">
          Password
        </label>
        <div className="flex gap-2">
          <input
            id="auth-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={isRegister ? 'At least 6 characters' : 'Enter your password'}
            className="min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-md border border-[var(--border-strong)] bg-[var(--surface-2)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface)]"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)] transition-colors duration-150 hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting
          ? isRegister
            ? 'Creating account...'
            : 'Signing in...'
          : isRegister
            ? 'Create Account'
            : 'Sign In'}
      </button>
    </form>
  )
}
