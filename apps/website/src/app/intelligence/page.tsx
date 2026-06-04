import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'
import Link from 'next/link'
import { getPublishedArticles } from '@packages/sdk/content/cms'
import { lexicalToPlainText } from '../../lib/lexical'
import { SiteHeader } from '../../components/layout/SiteHeader'
import { SiteFooter } from '../../components/layout/SiteFooter'

export const metadata: Metadata = {
  title: 'Intelligence Briefings | Mozaara',
  description:
    'Editorial commercial real estate intelligence — REIT updates, infrastructure alerts, macro analysis, and city focus dispatches.',
}

export default async function IntelligenceIndexPage() {
  const { docs: articles } = await getPublishedArticles(24, 1)

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <SiteHeader />
      <main className="max-w-5xl mx-auto px-6 md:px-12 py-16 md:py-24 space-y-12">
        <header className="space-y-4 border-b border-[var(--border-color)] pb-12">
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--text-accent)] font-bold">
            Editorial Intelligence
          </p>
          <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-tight">
            Institutional briefings
          </h1>
          <p className="text-[var(--text-secondary)] max-w-2xl font-mono text-sm leading-relaxed">
            Deep-dive narratives on Indian commercial real estate, infrastructure corridors,
            and REIT markets — ungated for audience validation.
          </p>
        </header>

        <div className="space-y-8">
          {articles.length === 0 ? (
            <p className="text-[var(--text-secondary)] font-mono text-sm">
              No published briefings yet. Connect Payload CMS and publish articles to populate
              this feed.
            </p>
          ) : (
            articles.map((article) => (
              <Link
                key={article.id}
                href={`/intelligence/${article.slug}`}
                className="editorial-card block group"
              >
                <div className="flex flex-wrap gap-3 text-[10px] font-mono text-[var(--text-secondary)] mb-3">
                  <span className="text-[var(--text-accent)] font-bold">{article.category}</span>
                  <span>
                    {new Date(article.published_date).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  {article.read_time && <span>{article.read_time}</span>}
                </div>
                <h2 className="text-2xl md:text-3xl font-serif font-bold group-hover:text-[var(--text-accent)] transition">
                  {article.title}
                </h2>
                {article.subtitle && (
                  <p className="mt-2 text-sm italic text-[var(--text-secondary)] font-serif">
                    {article.subtitle}
                  </p>
                )}
                <p className="mt-4 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                  {article.excerpt || lexicalToPlainText(article.content).slice(0, 280)}
                </p>
              </Link>
            ))
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

