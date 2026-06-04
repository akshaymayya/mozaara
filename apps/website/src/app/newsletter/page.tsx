import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'
import Link from 'next/link'
import { getNewsletterEditions, getLatestNewsletterEdition } from '@packages/sdk/content/cms'
import { SiteHeader } from '../../components/layout/SiteHeader'
import { SiteFooter } from '../../components/layout/SiteFooter'

export const metadata: Metadata = {
  title: 'Newsletter Dispatch | Mozaara',
  description: 'Weekly commercial real estate intelligence newsletter editions.',
}

export default async function NewsletterPage() {
  const [latest, editions] = await Promise.all([
    getLatestNewsletterEdition(),
    getNewsletterEditions(12),
  ])

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <SiteHeader />
      <main className="max-w-5xl mx-auto px-6 md:px-12 py-16 md:py-24 space-y-16">
        <header className="space-y-4">
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--text-accent)] font-bold">
            Weekly Dispatch
          </p>
          <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-tight">
            Newsletter archive
          </h1>
          <p className="text-[var(--text-secondary)] max-w-xl font-mono text-sm">
            Curated intelligence editions — subscribe free during our validation phase.
          </p>
        </header>

        {latest && (
          <section className="editorial-card space-y-4">
            <p className="text-[10px] font-mono uppercase text-[var(--text-accent)] font-bold">
              Latest edition #{latest.edition_number}
            </p>
            <h2 className="text-2xl md:text-3xl font-serif font-bold">{latest.title}</h2>
            {latest.preview_text && (
              <p className="text-sm text-[var(--text-secondary)]">{latest.preview_text}</p>
            )}
            {typeof latest.hero_article === 'object' && latest.hero_article?.slug && (
              <Link
                href={`/intelligence/${latest.hero_article.slug}`}
                className="inline-flex text-[10px] font-mono font-bold text-[var(--text-accent)] hover:underline uppercase"
              >
                Read lead story →
              </Link>
            )}
          </section>
        )}

        <section className="space-y-6">
          <h2 className="text-[11px] font-mono uppercase tracking-widest text-[var(--text-secondary)] font-bold">
            Past editions
          </h2>
          {editions.length === 0 ? (
            <p className="text-sm font-mono text-[var(--text-secondary)]">
              No sent editions in CMS yet.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-color)] border border-[var(--border-color)] rounded-xl overflow-hidden">
              {editions.map((ed) => (
                <li
                  key={ed.id}
                  className="px-6 py-5 bg-[var(--bg-card)] hover:bg-[var(--bg-secondary)] transition flex justify-between items-start gap-4"
                >
                  <div>
                    <span className="text-[10px] font-mono text-[var(--text-accent)]">
                      #{ed.edition_number}
                    </span>
                    <p className="font-serif font-bold mt-1">{ed.title}</p>
                    {ed.sent_date && (
                      <p className="text-[10px] font-mono text-[var(--text-secondary)] mt-1">
                        {new Date(ed.sent_date).toLocaleDateString('en-IN')}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section id="subscribe" className="editorial-card text-center space-y-6 py-12">
          <h2 className="text-2xl font-serif font-bold">Join the dispatch</h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            Free weekly briefings on REIT markets, infrastructure corridors, and macro real
            estate intelligence.
          </p>
          <Link
            href="/#newsletter-signup"
            className="inline-block px-8 py-4 bg-[var(--text-accent)] text-white rounded font-mono font-bold text-xs uppercase tracking-wider hover:opacity-90 transition"
          >
            Subscribe on homepage
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}

