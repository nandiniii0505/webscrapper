import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ScrapedInspector from '../components/ScrapedInspector'
import { extractErrorMessage } from '../services/api'
import {
  deleteScrapedRecordRequest,
  getScrapedRecordRequest,
} from '../services/scraperService'

export default function HistoryDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [record, setRecord] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const response = await getScrapedRecordRequest(id)
        if (!cancelled) {
          setRecord(response.data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(extractErrorMessage(err, 'Could not load this scraped record.'))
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
  }, [id, reloadTick])

  const handleRetry = () => {
    setLoading(true)
    setError('')
    setReloadTick((tick) => tick + 1)
  }

  const handleDelete = async () => {
    setDeleting(true)
    setError('')
    try {
      await deleteScrapedRecordRequest(id)
      navigate('/history', { replace: true })
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete this record.'))
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/history"
          className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)]"
        >
          Back to Archive
        </Link>

        <Link
          to="/scrape"
          className="inline-flex min-h-[44px] items-center rounded-md bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
        >
          New Scrape
        </Link>
      </div>

      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8 text-center"
        >
          <p className="text-base font-medium text-[var(--text)]">
            Loading scraped record...
          </p>
          <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
            Record ID: {id}
          </p>
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-6"
        >
          <h1 className="text-base font-semibold text-[var(--danger)]">
            Record unavailable
          </h1>
          <p className="mt-1.5 text-sm text-[var(--danger)]">{error}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--danger-border)] px-4 text-sm font-medium text-[var(--danger)]"
            >
              Retry
            </button>
            <Link
              to="/history"
              className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--text)]"
            >
              Return to Archive
            </Link>
          </div>
        </div>
      )}

      {!loading && !error && !record && (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <h1 className="text-base font-semibold text-[var(--text)]">
            Record not found
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            This scrape may have been deleted or belongs to another account.
          </p>
        </div>
      )}

      {!loading && !error && record && (
        <ScrapedInspector
          data={record}
          onDelete={handleDelete}
          deleting={deleting}
        />
      )}
    </div>
  )
}
