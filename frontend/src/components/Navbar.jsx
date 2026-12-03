import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', end: true },
  { to: '/scrape', label: 'Scraper' },
  { to: '/history', label: 'Archive' },
]

function getUserInitials(user) {
  const source = user?.name || user?.email || 'U'
  const parts = source.trim().split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

function desktopLinkClass({ isActive }) {
  return [
    'inline-flex items-center min-h-[44px] px-3 rounded-md text-sm font-medium transition-colors duration-150',
    isActive
      ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
      : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]',
  ].join(' ')
}

function mobileLinkClass({ isActive }) {
  return [
    'flex items-center min-h-[44px] px-3 rounded-md text-base font-medium transition-colors duration-150',
    isActive
      ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
      : 'text-[var(--text)] hover:bg-[var(--surface-2)]',
  ].join(' ')
}

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [openAtPath, setOpenAtPath] = useState(null)

  const menuOpen = openAtPath === location.pathname

  useEffect(() => {
    if (!menuOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenAtPath(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const handleLogout = () => {
    logout()
    setOpenAtPath(null)
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[var(--accent)] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--accent-contrast)]"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md px-1 text-base font-semibold tracking-tight text-[var(--text)]"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--surface-2)] font-mono text-xs font-medium text-[var(--accent-soft-text)]">
              [W]
            </span>
            <span>WebScraper</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex md:items-center md:gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={desktopLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex md:items-center md:gap-2">
            {isAuthenticated ? (
              <>
                <div className="flex min-h-[44px] items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface-2)] px-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--accent-contrast)]"
                  >
                    {getUserInitials(user)}
                  </span>
                  <span className="max-w-[140px] truncate text-sm font-medium text-[var(--text)]">
                    {user?.name || user?.email || 'Account'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] px-3 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)]"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] px-3.5 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)]"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[44px] items-center rounded-md bg-[var(--accent)] px-3.5 text-sm font-semibold text-[var(--accent-contrast)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
                >
                  Create account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              setOpenAtPath((current) =>
                current === location.pathname ? null : location.pathname,
              )
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-md border border-[var(--border-strong)] px-3 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)] md:hidden"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="h-4 w-4"
            >
              {menuOpen ? (
                <path d="M5 5l10 10M15 5L5 15" />
              ) : (
                <path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13" />
              )}
            </svg>
            <span>{menuOpen ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={mobileLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 border-t border-[var(--border)] pt-4">
            {isAuthenticated ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2.5 px-1">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--accent-contrast)]"
                  >
                    {getUserInitials(user)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text)]">
                      {user?.name || 'Signed in'}
                    </p>
                    {user?.email && (
                      <p className="truncate text-xs text-[var(--text-muted)]">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[var(--border-strong)] px-4 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)]"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  to="/login"
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[var(--border-strong)] px-4 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)]"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
                >
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
