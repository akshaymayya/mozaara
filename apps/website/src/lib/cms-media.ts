import type { CMSMedia } from './cms'

const CMS_ORIGIN =
  process.env.NEXT_PUBLIC_CMS_URL ||
  process.env.CMS_URL ||
  'http://localhost:3001'

/** Resolve Payload media URL (relative or absolute) */
export function cmsMediaUrl(media?: CMSMedia | string | null): string | undefined {
  if (!media) return undefined
  if (typeof media === 'string') return media
  const url = media.url || media.sizes?.hero?.url || media.sizes?.card?.url
  if (!url) return undefined
  if (url.startsWith('http')) return url
  return `${CMS_ORIGIN.replace(/\/$/, '')}${url.startsWith('/') ? '' : '/'}${url}`
}
