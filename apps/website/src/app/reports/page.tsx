import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'
import Link from 'next/link'
import { getReports } from '@packages/sdk/content/cms'
import { SiteHeader } from '../../components/layout/SiteHeader'
import { SiteFooter } from '../../components/layout/SiteFooter'

export const metadata: Metadata = {
  title: 'Research Reports | Mozaara',
  description: 'Institutional market reports and research PDFs for Indian commercial real estate.',
}

export default async function ReportsPage() {
  const reports = await getReports()

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <SiteHeader />
      <main className="max-w-5xl mx-auto px-6 md:px-12 py-16 md:py-24 space-y-12">
        <header className="space-y-4 border-b border-[var(--border-color)] pb-12">
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--text-accent)] font-bold">
            Research Library
          </p>
          <h1 className="text-4xl md:text-5xl font-serif font-bold">Featured reports</h1>
          <p className="text-sm font-mono text-[var(--text-secondary)] max-w-xl">
            Download institutional research — all tiers currently open during validation.
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-6">
          {reports.length === 0 ? (
            <p className="text-sm font-mono text-[var(--text-secondary)] col-span-2">
              No reports published in CMS yet.
            </p>
          ) : (
            reports.map((r) => (
              <article key={r.id} className="editorial-card space-y-3">
                <span className="text-[10px] font-mono text-[var(--text-accent)] uppercase font-bold">
                  {r.tier} · {r.report_type || 'Research'}
                </span>
                <h2 className="text-xl font-serif font-bold">{r.title}</h2>
                <p className="text-sm text-[var(--text-secondary)]">{r.description}</p>
                <p className="text-[10px] font-mono text-[var(--text-secondary)]">
                  {new Date(r.published_date).toLocaleDateString('en-IN')}
                  {r.page_count ? ` · ${r.page_count} pages` : ''}
                </p>
              </article>
            ))
          )}
        </div>

        <p className="text-center">
          <Link href="/" className="text-[10px] font-mono text-[var(--text-accent)] hover:underline">
            ← Return to intelligence platform
          </Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  )
}

