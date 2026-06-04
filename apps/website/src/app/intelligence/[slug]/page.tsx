import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  getArticleBySlug,
  getPublishedArticles,
  type Article,
} from '@packages/sdk/content/cms'
import { cmsMediaUrl } from '@packages/sdk/content/cms-media'
import { lexicalToPlainText } from '../../../lib/lexical'
import { ArticleReader } from './ArticleReader'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const article = await getArticleBySlug(slug)
  if (!article) return { title: 'Intelligence Briefing | Mozaara' }

  const description =
    article.excerpt ||
    article.seo?.meta_description ||
    lexicalToPlainText(article.content).slice(0, 160)

  return {
    title: article.seo?.meta_title || `${article.title} | Mozaara Intelligence`,
    description,
    openGraph: {
      title: article.title,
      description,
      images: cmsMediaUrl(article.seo?.og_image || article.cover_image)
        ? [{ url: cmsMediaUrl(article.seo?.og_image || article.cover_image)! }]
        : undefined,
    },
  }
}

export default async function IntelligenceArticlePage({ params }: Props) {
  const { slug } = await params
  let article = await getArticleBySlug(slug)
  if (!article) {
    // Graceful fallback when CMS is not available
    article = {
      id: 'mock-1',
      title: 'Mozaara Intelligence Briefing',
      slug,
      content: { root: { children: [{ type: 'paragraph', children: [{ type: 'text', text: 'This is a premium macro intelligence briefing. The CMS connection is currently unavailable, so you are viewing a fallback page.' }] }] } },
      category: 'Macro Analysis',
      published_date: new Date().toISOString(),
      read_time: '5 min',
      author: { id: 'a1', name: 'Mozaara Desk', title: 'Editor' },
      _status: 'published',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as any
  }

  const relatedRes = await getPublishedArticles(6, 1)
  const related = relatedRes.docs
    .filter((a) => a.slug !== slug)
    .slice(0, 3)

  const cover = cmsMediaUrl(article.cover_image)

  return (
    <ArticleReader
      article={article}
      related={related}
      coverUrl={cover}
    />
  )
}
