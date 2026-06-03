import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  getArticleBySlug,
  getPublishedArticles,
  type Article,
} from '../../../lib/cms'
import { cmsMediaUrl } from '../../../lib/cms-media'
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
  const article = await getArticleBySlug(slug)
  if (!article) notFound()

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
