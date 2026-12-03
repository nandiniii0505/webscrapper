import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const EXTRACTION_SCHEMA = [
  { field: 'title', selector: '<title>', limit: 'First match' },
  { field: 'description', selector: 'meta[name="description"]', limit: 'Content attribute' },
  { field: 'headings', selector: 'h1, h2, h3', limit: 'Up to 100 items' },
  { field: 'paragraphs', selector: 'p', limit: 'Up to 100 items' },
  { field: 'images', selector: 'img[src]', limit: 'Up to 50 resolved URLs' },
  { field: 'links', selector: 'a[href]', limit: 'Up to 100 resolved URLs' },
]

export default function HomePage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="space-y-12 sm:space-y-16">
      <section className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
        <div className="space-y-6 lg:col-span-7">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl">
            Extract structured HTML data from any public URL.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
            Submit a webpage URL to parse its title, meta description, headings, paragraphs,
            resolved image URLs, and anchor links. Each run saves directly to your account
            archive so you can inspect sections, copy JSON, or remove records at any time.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              to="/scrape"
              className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
            >
              Open URL Scraper
            </Link>

            {isAuthenticated ? (
              <Link
                to="/history"
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)]"
              >
                View Saved Archive
              </Link>
            ) : (
              <Link
                to="/register"
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)]"
              >
                Create Account
              </Link>
            )}
          </div>
        </div>

        <aside
          aria-label="Backend extraction specification"
          className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-2)] px-4 py-3">
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Extracted Document Fields
            </h2>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              10s timeout / 5 MB max
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs text-[var(--text-muted)]">
                  <th className="px-4 py-2.5 font-medium">Field</th>
                  <th className="px-4 py-2.5 font-medium">Source</th>
                  <th className="px-4 py-2.5 font-medium">Cap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {EXTRACTION_SCHEMA.map((row) => (
                  <tr key={row.field}>
                    <td className="px-4 py-2.5 font-mono text-xs font-medium text-[var(--accent-soft-text)]">
                      {row.field}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-[var(--text)]">
                      {row.selector}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-[var(--text-muted)]">
                      {row.limit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </aside>
      </section>

      <section
        aria-label="How the workspace operates"
        className="border-t border-[var(--border)] pt-8 sm:pt-10"
      >
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-xl font-semibold tracking-tight text-[var(--text)]">
            Console Workflow
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Authenticated endpoints store every scrape under your user record.
          </p>
        </div>

        <ol className="grid gap-6 md:grid-cols-3">
          <li className="border-t-2 border-[var(--accent)] pt-4">
            <span className="font-mono text-xs font-medium text-[var(--accent-soft-text)]">
              01 / Target
            </span>
            <h3 className="mt-1.5 text-base font-semibold text-[var(--text)]">
              Submit a public HTTP or HTTPS URL
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
              The server fetches the HTML document with Axios and parses DOM nodes with Cheerio.
            </p>
          </li>

          <li className="border-t-2 border-[var(--border-strong)] pt-4">
            <span className="font-mono text-xs font-medium text-[var(--text-muted)]">
              02 / Inspect
            </span>
            <h3 className="mt-1.5 text-base font-semibold text-[var(--text)]">
              Review headings, copy, images, and links
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
              Switch between structured tabs, filter extracted links, or copy the full JSON document.
            </p>
          </li>

          <li className="border-t-2 border-[var(--border-strong)] pt-4">
            <span className="font-mono text-xs font-medium text-[var(--text-muted)]">
              03 / Archive
            </span>
            <h3 className="mt-1.5 text-base font-semibold text-[var(--text)]">
              Revisit or delete saved scrapes
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
              Search your saved history by page title or URL, inspect details, or remove old entries.
            </p>
          </li>
        </ol>
      </section>
    </div>
  )
}
