'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import type { Article } from '@packages/sdk/content/cms'
import { LexicalContent } from '../../../lib/lexical'
import { SiteHeader } from '../../../components/layout/SiteHeader'
import { SiteFooter } from '../../../components/layout/SiteFooter'
import { ReadingProgress } from '../../../components/article/ReadingProgress'
import { fadeUp, viewportOnce } from '../../../lib/motion-presets'

export function ArticleReader({
  article,
  related,
  coverUrl,
}: {
  article: Article
  related: Article[]
  coverUrl?: string
}) {
  const authorName =
    typeof article.author === 'object' ? article.author?.name : 'Editorial Desk'
  const authorTitle =
    typeof article.author === 'object' ? article.author?.title : 'Mozaara Research'

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <ReadingProgress />
      <SiteHeader />

      <article className="max-w-3xl mx-auto px-6 md:px-8 pt-12 pb-24">
        <Link
          href="/intelligence"
          className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-accent)] transition mb-10"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> All Intelligence
        </Link>

        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="space-y-6 mb-12"
        >
          <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-[var(--text-secondary)] uppercase tracking-wider">
            <span className="text-[var(--text-accent)] border border-[var(--border-color)] px-2 py-0.5 rounded font-bold">
              {article.category}
            </span>
            <span>
              {new Date(article.published_date).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
            {article.read_time && <span>{article.read_time}</span>}
          </div>

          <h1 className="text-3xl md:text-5xl font-serif font-bold leading-[1.08] tracking-tight">
            {article.title}
          </h1>

          {article.subtitle && (
            <p className="text-lg md:text-xl text-[var(--text-secondary)] font-serif italic leading-relaxed">
              {article.subtitle}
            </p>
          )}

          <div className="flex items-center gap-3 pt-4 border-t border-[var(--border-color)]">
            <span className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] flex items-center justify-center text-xs font-bold text-[var(--text-accent)]">
              {authorName.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <p className="text-sm font-bold">{authorName}</p>
              <p className="text-[10px] font-mono text-[var(--text-secondary)] uppercase">
                {authorTitle}
              </p>
            </div>
          </div>
        </motion.header>

        {coverUrl && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative aspect-[16/9] rounded-xl overflow-hidden border border-[var(--border-color)] mb-14"
          >
            <Image
              src={coverUrl}
              alt={article.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </motion.div>
        )}

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          variants={fadeUp}
        >
          <LexicalContent content={article.content} />
        </motion.div>

        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-12 pt-8 border-t border-[var(--border-color)]">
            {article.tags.map((t, i) => (
              <span key={i} className="tag-glass text-[10px] font-mono px-3 py-1 rounded-full">
                {t.tag}
              </span>
            ))}
          </div>
        )}
      </article>

      {related.length > 0 && (
        <section className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)] py-16">
          <div className="max-w-5xl mx-auto px-6 md:px-8">
            <h2 className="text-[11px] font-mono uppercase tracking-widest text-[var(--text-secondary)] font-bold mb-8">
              Related Intelligence
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/intelligence/${r.slug}`}
                  className="editorial-card group block"
                >
                  <p className="text-[10px] font-mono text-[var(--text-accent)] mb-2">
                    {r.category}
                  </p>
                  <h3 className="font-serif font-bold text-lg leading-snug group-hover:text-[var(--text-accent)] transition">
                    {r.title}
                  </h3>
                  <span className="inline-flex items-center gap-1 mt-4 text-[10px] font-mono text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                    Read briefing <ArrowUpRight className="w-3 h-3" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <SiteFooter />
    </div>
  )
}
