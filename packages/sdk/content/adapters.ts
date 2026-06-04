// packages/sdk/content/adapters.ts

export interface NormalizedArticle {
  id: string;
  title: string;
  summary: string;
  author: string;
  publishedAt: string;
  imageUrl?: string;
}

export function normalizePayloadArticle(payloadArticle: any): NormalizedArticle {
  return {
    id: payloadArticle.id,
    title: payloadArticle.title,
    summary: payloadArticle.content ? payloadArticle.content.substring(0, 150) + '...' : '',
    author: payloadArticle.author?.name || 'Unknown',
    publishedAt: payloadArticle.createdAt,
    imageUrl: payloadArticle.heroImage?.url || undefined,
  };
}

export function normalizeAiArticle(aiArticle: any): NormalizedArticle {
  return {
    id: aiArticle.id,
    title: aiArticle.title,
    summary: aiArticle.ai_summary,
    author: aiArticle.source_name,
    publishedAt: aiArticle.published_date,
  };
}
