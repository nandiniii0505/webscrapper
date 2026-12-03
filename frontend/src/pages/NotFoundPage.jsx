import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
      <p className="font-mono text-sm font-medium text-[var(--accent-soft-text)]">
        404
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text)]">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-[var(--text-muted)]">
        The route you requested does not exist in WebScraper Console.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
        >
          Go to Overview
        </Link>
        <Link
          to="/scrape"
          className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] px-5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
        >
          Open URL Scraper
        </Link>
      </div>
    </div>
  )
}
