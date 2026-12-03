import { useState } from 'react'
import { Link } from 'react-router-dom'
import ScrapedInspector from '../components/ScrapedInspector'
import { extractErrorMessage } from '../services/api'
import { scrapeWebsiteRequest } from '../services/scraperService'

function normalizeAndValidateUrl(rawValue) {
  const trimmed = rawValue.trim()
  if (!trimmed) {
    return { valid: false, error: 'Enter a target webpage URL before running a scrape.' }
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`

  try {
    const parsed = new URL(withProtocol)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, error: 'Only HTTP and HTTPS URLs are supported.' }
    }
    return { valid: true, url: parsed.toString() }
  } catch {
    return { valid: false, error: 'Enter a valid URL such as https://example.org.' }
  }
}

export default function ScraperPage() {
  const [urlInput, setUrlInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const check = normalizeAndValidateUrl(urlInput)
    if (!check.valid) {
      setError(check.error)
      return
    }

    setLoading(true)
    try {
      const response = await scrapeWebsiteRequest(check.url)
      setResult(response.data)
      setUrlInput(check.url)
    } catch (err) {
      setError(
        extractErrorMessage(
          err,
          'Could not scrape the requested URL. Verify the site is reachable and try again.',
        ),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
            URL Scraper Console
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Fetch a public webpage and inspect its parsed HTML structure.
          </p>
        </div>

        <Link
          to="/history"
          className="inline-flex min-h-[44px] items-center self-start rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)] sm:self-auto"
        >
          Open Archive
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
      >
        <label
          htmlFor="target-url"
          className="block text-sm font-medium text-[var(--text)]"
        >
          Target URL
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <input
            id="target-url"
            name="url"
            type="url"
            value={urlInput}
            onChange={(event) => setUrlInput(event.target.value)}
            placeholder="https://example.org/article"
            disabled={loading}
            className="min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 font-mono text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] transition-colors duration-150 hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Scraping page...' : 'Run Scrape'}
          </button>
        </div>
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          Requests time out after 10 seconds and accept HTML payloads up to 5 MB.
        </p>
      </form>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[var(--danger)]">
              Scrape failed
            </h2>
            <p className="text-sm text-[var(--danger)]">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => setError('')}
            className="inline-flex min-h-[44px] shrink-0 items-center self-start rounded-md border border-[var(--danger-border)] px-3.5 text-xs font-medium text-[var(--danger)] sm:self-auto"
          >
            Dismiss
          </button>
        </div>
      )}

      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8 text-center"
        >
          <p className="text-base font-medium text-[var(--text)]">
            Fetching document and extracting elements...
          </p>
          <p className="mt-1.5 font-mono text-xs text-[var(--text-muted)]">
            Parsing title, meta description, headings, paragraphs, images, and links
          </p>
        </div>
      )}

      {!loading && !result && !error && (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
          <h2 className="text-base font-semibold text-[var(--text)]">
            No extraction loaded yet
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--text-muted)]">
            Enter a public HTTP or HTTPS URL above and choose Run Scrape to view parsed page
            elements right here.
          </p>
        </div>
      )}

      {!loading && result && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-[var(--accent-soft-text)]">
              Extraction complete
            </p>
            {result._id && (
              <Link
                to={`/history/${result._id}`}
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--accent-soft-text)] underline underline-offset-4"
              >
                Open permalink record
              </Link>
            )}
          </div>
          <ScrapedInspector data={result} />
        </div>
      )}
    </div>
  )
}
