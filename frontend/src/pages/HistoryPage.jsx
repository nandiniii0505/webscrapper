import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { extractErrorMessage } from '../services/api'
import {
  deleteScrapedRecordRequest,
  getScrapedHistoryRequest,
} from '../services/scraperService'

function formatDate(value) {
  if (!value) return 'Unknown date'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown date'
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function HistoryPage() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [pendingDeleteId, setPendingDeleteId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const response = await getScrapedHistoryRequest()
        if (!cancelled) {
          setRecords(Array.isArray(response.data) ? response.data : [])
        }
      } catch (err) {
        if (!cancelled) {
          setError(extractErrorMessage(err, 'Failed to load saved scrapes.'))
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reloadTick])

  const handleRetry = () => {
    setLoading(true)
    setError('')
    setReloadTick((tick) => tick + 1)
  }

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return records
    return records.filter((item) => {
      const titleMatch = (item.title || '').toLowerCase().includes(query)
      const urlMatch = (item.url || '').toLowerCase().includes(query)
      return titleMatch || urlMatch
    })
  }, [records, searchQuery])

  const handleDelete = async (id) => {
    setDeletingId(id)
    setError('')
    try {
      await deleteScrapedRecordRequest(id)
      setRecords((prev) => prev.filter((item) => item._id !== id))
      setPendingDeleteId(null)
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not delete the selected record.'))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
            Saved Scrape Archive
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            {loading
              ? 'Loading stored extraction records...'
              : `${records.length} ${records.length === 1 ? 'record' : 'records'} saved in your account`}
          </p>
        </div>

        <Link
          to="/scrape"
          className="inline-flex min-h-[44px] items-center justify-center self-start rounded-md bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)] transition-colors duration-150 hover:bg-[var(--accent-hover)] sm:self-auto"
        >
          New Scrape
        </Link>
      </div>

      {!loading && records.length > 0 && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label htmlFor="archive-filter" className="text-sm font-medium text-[var(--text)]">
            Filter archive
          </label>
          <input
            id="archive-filter"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by page title or URL..."
            className="min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] sm:max-w-sm"
          />
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[var(--danger)]">
              Unable to complete request
            </h2>
            <p className="text-sm text-[var(--danger)]">{error}</p>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex min-h-[44px] shrink-0 items-center self-start rounded-md border border-[var(--danger-border)] px-4 text-sm font-medium text-[var(--danger)] sm:self-auto"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8 text-center"
        >
          <p className="text-base font-medium text-[var(--text)]">
            Loading saved archive...
          </p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Fetching your stored scrapes from the API.
          </p>
        </div>
      ) : records.length === 0 && !error ? (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
          <h2 className="text-base font-semibold text-[var(--text)]">
            Your archive is empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-muted)]">
            No pages have been scraped under this account yet. Run your first URL scrape to
            store headings, paragraphs, images, and links here.
          </p>
          <Link
            to="/scrape"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
          >
            Open URL Scraper
          </Link>
        </div>
      ) : filteredRecords.length === 0 && !error ? (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <h2 className="text-base font-semibold text-[var(--text)]">
            No matching scrapes
          </h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            No saved records match &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] px-4 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
          >
            Clear filter
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredRecords.map((item) => {
            const isConfirming = pendingDeleteId === item._id
            const isDeleting = deletingId === item._id

            return (
              <li
                key={item._id}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors duration-150 hover:border-[var(--border-strong)]"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 space-y-1.5">
                    <Link
                      to={`/history/${item._id}`}
                      className="block text-base font-semibold text-[var(--text)] hover:text-[var(--accent-soft-text)]"
                    >
                      {item.title || 'No title found'}
                    </Link>
                    <p className="break-all font-mono text-xs text-[var(--accent-soft-text)]">
                      {item.url}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-[var(--text-muted)]">
                      <span>{formatDate(item.scrapedAt || item.createdAt)}</span>
                      <span className="font-mono">
                        {item.headings?.length ?? 0} headings
                      </span>
                      <span className="font-mono">
                        {item.paragraphs?.length ?? 0} paragraphs
                      </span>
                      <span className="font-mono">
                        {item.images?.length ?? 0} images
                      </span>
                      <span className="font-mono">
                        {item.links?.length ?? 0} links
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/history/${item._id}`}
                      className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--bg)]"
                    >
                      Inspect Record
                    </Link>

                    {!isConfirming ? (
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(item._id)}
                        className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3.5 text-sm font-medium text-[var(--danger)] transition-colors duration-150 hover:opacity-90"
                      >
                        Delete
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDelete(item._id)}
                          className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3.5 text-sm font-semibold text-[var(--danger)] disabled:opacity-60"
                        >
                          {isDeleting ? 'Deleting...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setPendingDeleteId(null)}
                          className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] px-3 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
