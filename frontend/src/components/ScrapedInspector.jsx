import { useMemo, useState } from 'react'

function formatTimestamp(value) {
  if (!value) return 'Unknown time'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown time'
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function ScrapedInspector({
  data,
  onDelete,
  deleting = false,
}) {
  const [activeTab, setActiveTab] = useState('summary')
  const [copiedKey, setCopiedKey] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [linkFilter, setLinkFilter] = useState('')

  const headings = useMemo(() => data?.headings || [], [data?.headings])
  const paragraphs = useMemo(() => data?.paragraphs || [], [data?.paragraphs])
  const images = useMemo(() => data?.images || [], [data?.images])
  const links = useMemo(() => data?.links || [], [data?.links])

  const filteredLinks = useMemo(() => {
    const query = linkFilter.trim().toLowerCase()
    if (!query) return links
    return links.filter((href) => href.toLowerCase().includes(query))
  }, [links, linkFilter])

  if (!data) return null

  const tabs = [
    { id: 'summary', label: 'Summary' },
    { id: 'headings', label: `Headings (${headings.length})` },
    { id: 'paragraphs', label: `Paragraphs (${paragraphs.length})` },
    { id: 'images', label: `Images (${images.length})` },
    { id: 'links', label: `Links (${links.length})` },
    { id: 'json', label: 'Raw JSON' },
  ]

  const copyText = async (value, key) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? '' : current))
      }, 1800)
    } catch {
      // Clipboard write unavailable in non-HTTPS contexts
    }
  }

  return (
    <section
      aria-label="Scraped page inspection"
      className="rounded-lg border border-[var(--border)] bg-[var(--surface)]"
    >
      <div className="border-b border-[var(--border)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-[var(--text)] sm:text-2xl">
              {data.title || 'No title found'}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <a
                href={data.url}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all font-mono text-xs text-[var(--accent-soft-text)] underline decoration-[var(--border-strong)] underline-offset-4 hover:opacity-90 sm:text-sm"
              >
                {data.url}
              </a>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Scraped {formatTimestamp(data.scrapedAt || data.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => copyText(JSON.stringify(data, null, 2), 'json-top')}
              className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)]"
            >
              {copiedKey === 'json-top' ? 'Copied JSON' : 'Copy JSON'}
            </button>

            {onDelete && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3.5 text-sm font-medium text-[var(--danger)] transition-colors duration-150 hover:opacity-90"
              >
                Delete record
              </button>
            )}

            {onDelete && confirmDelete && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={onDelete}
                  className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3.5 text-sm font-semibold text-[var(--danger)] disabled:opacity-60"
                >
                  {deleting ? 'Deleting...' : 'Confirm delete'}
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmDelete(false)}
                  className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] px-3 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-4 sm:grid-cols-4">
          <div className="rounded-md bg-[var(--surface-2)] px-3.5 py-2.5">
            <dt className="text-xs font-medium text-[var(--text-muted)]">Headings</dt>
            <dd className="mt-1 font-mono text-lg font-medium text-[var(--text)]">
              {headings.length}
            </dd>
          </div>
          <div className="rounded-md bg-[var(--surface-2)] px-3.5 py-2.5">
            <dt className="text-xs font-medium text-[var(--text-muted)]">Paragraphs</dt>
            <dd className="mt-1 font-mono text-lg font-medium text-[var(--text)]">
              {paragraphs.length}
            </dd>
          </div>
          <div className="rounded-md bg-[var(--surface-2)] px-3.5 py-2.5">
            <dt className="text-xs font-medium text-[var(--text-muted)]">Images</dt>
            <dd className="mt-1 font-mono text-lg font-medium text-[var(--text)]">
              {images.length}
            </dd>
          </div>
          <div className="rounded-md bg-[var(--surface-2)] px-3.5 py-2.5">
            <dt className="text-xs font-medium text-[var(--text-muted)]">Links</dt>
            <dd className="mt-1 font-mono text-lg font-medium text-[var(--text)]">
              {links.length}
            </dd>
          </div>
        </dl>
      </div>

      <div
        role="tablist"
        aria-label="Extracted content sections"
        className="flex flex-wrap gap-1.5 border-b border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5 sm:px-6"
      >
        {tabs.map((tab) => {
          const selected = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={[
                'min-h-[44px] rounded-md px-3 text-sm font-medium transition-colors duration-150',
                selected
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text)] hover:bg-[var(--surface)]',
              ].join(' ')}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <div className="p-5 sm:p-6">
        {activeTab === 'summary' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text)]">
                Meta description
              </h3>
              <p className="mt-2 rounded-md border border-[var(--border)] bg-[var(--surface-2)] p-4 text-sm leading-relaxed text-[var(--text)]">
                {data.description || 'No description found'}
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text)]">
                  Top headings
                </h3>
                {headings.length === 0 ? (
                  <p className="mt-2 text-sm text-[var(--text-muted)]">
                    No h1, h2, or h3 headings were present on this page.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {headings.slice(0, 6).map((heading, index) => (
                      <li
                        key={`${index}-${heading.slice(0, 24)}`}
                        className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
                      >
                        {heading}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--text)]">
                  Lead paragraphs
                </h3>
                {paragraphs.length === 0 ? (
                  <p className="mt-2 text-sm text-[var(--text-muted)]">
                    No paragraph elements were extracted from this page.
                  </p>
                ) : (
                  <div className="mt-2 space-y-3">
                    {paragraphs.slice(0, 3).map((paragraph, index) => (
                      <p
                        key={`${index}-${paragraph.slice(0, 24)}`}
                        className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm leading-relaxed text-[var(--text)]"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'headings' && (
          <div>
            {headings.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                No h1, h2, or h3 headings were extracted from this page.
              </p>
            ) : (
              <ol className="space-y-2">
                {headings.map((heading, index) => (
                  <li
                    key={`${index}-${heading.slice(0, 32)}`}
                    className="flex items-start gap-3 rounded-md border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text)]"
                  >
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 break-words">{heading}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}

        {activeTab === 'paragraphs' && (
          <div>
            {paragraphs.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                No paragraph text blocks were extracted from this page.
              </p>
            ) : (
              <div className="space-y-3">
                {paragraphs.map((paragraph, index) => (
                  <article
                    key={`${index}-${paragraph.slice(0, 32)}`}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-4 text-sm leading-relaxed text-[var(--text)]"
                  >
                    <span className="mb-1.5 block font-mono text-xs text-[var(--text-muted)]">
                      Paragraph {index + 1}
                    </span>
                    <p className="break-words">{paragraph}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'images' && (
          <div>
            {images.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                No image tags with valid source URLs were found on this page.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {images.map((src, index) => (
                  <div
                    key={`${index}-${src}`}
                    className="flex flex-col justify-between overflow-hidden rounded-md border border-[var(--border)] bg-[var(--bg)]"
                  >
                    <div className="flex h-40 items-center justify-center border-b border-[var(--border)] bg-[var(--surface-2)] p-2">
                      <img
                        src={src}
                        alt={`Extracted image ${index + 1}`}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain"
                        onError={(event) => {
                          event.currentTarget.style.display = 'none'
                        }}
                      />
                    </div>
                    <div className="space-y-2 p-3">
                      <p className="truncate font-mono text-xs text-[var(--text-muted)]" title={src}>
                        {src}
                      </p>
                      <div className="flex items-center gap-2">
                        <a
                          href={src}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center text-xs font-medium text-[var(--accent-soft-text)] underline underline-offset-4"
                        >
                          Open source
                        </a>
                        <button
                          type="button"
                          onClick={() => copyText(src, `img-${index}`)}
                          className="inline-flex min-h-[44px] items-center px-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
                        >
                          {copiedKey === `img-${index}` ? 'Copied' : 'Copy URL'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'links' && (
          <div className="space-y-4">
            {links.length > 0 && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <label htmlFor="links-filter" className="text-sm font-medium text-[var(--text)]">
                  Filter extracted links
                </label>
                <input
                  id="links-filter"
                  type="search"
                  value={linkFilter}
                  onChange={(event) => setLinkFilter(event.target.value)}
                  placeholder="Filter by domain or path..."
                  className="min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] sm:max-w-xs"
                />
              </div>
            )}

            {links.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                No anchor links were extracted from this page.
              </p>
            ) : filteredLinks.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                No extracted links match &ldquo;{linkFilter}&rdquo;.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border)] rounded-md border border-[var(--border)] bg-[var(--bg)]">
                {filteredLinks.map((href, index) => (
                  <li
                    key={`${index}-${href}`}
                    className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-w-0 break-all font-mono text-xs text-[var(--accent-soft-text)] underline underline-offset-4 hover:opacity-90 sm:text-sm"
                    >
                      {href}
                    </a>
                    <button
                      type="button"
                      onClick={() => copyText(href, `link-${index}`)}
                      className="inline-flex min-h-[44px] shrink-0 items-center self-start rounded-md border border-[var(--border)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-2)] sm:self-auto"
                    >
                      {copiedKey === `link-${index}` ? 'Copied' : 'Copy'}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'json' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--text-muted)]">
                Full persisted MongoDB document payload
              </p>
              <button
                type="button"
                onClick={() => copyText(JSON.stringify(data, null, 2), 'json-tab')}
                className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] px-3 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
              >
                {copiedKey === 'json-tab' ? 'Copied JSON' : 'Copy JSON'}
              </button>
            </div>
            <pre className="max-h-[540px] overflow-auto rounded-md border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-xs leading-relaxed text-[var(--text)]">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </section>
  )
}
