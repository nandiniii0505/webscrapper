import { Link, Outlet } from 'react-router-dom'
import Navbar from './Navbar'

export default function Layout() {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg)] text-[var(--text)]">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="font-medium text-[var(--text)]">
            WebScraper Console
            <span className="ml-2 font-normal text-[var(--text-muted)]">
              HTML structure extraction and archive
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center hover:text-[var(--text)]"
            >
              Overview
            </Link>
            <Link
              to="/scrape"
              className="inline-flex min-h-[44px] items-center hover:text-[var(--text)]"
            >
              Scraper
            </Link>
            <Link
              to="/history"
              className="inline-flex min-h-[44px] items-center hover:text-[var(--text)]"
            >
              Archive
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
