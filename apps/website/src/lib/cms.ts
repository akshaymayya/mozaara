/**
 * Mozaara Headless CMS Bridge
 *
 * Type-safe, ISR-aware API client for communicating with the private
 * Payload CMS REST API. All public endpoints apply published-only filtering;
 * authenticated endpoints return draft + published content.
 *
 * Environment:
 *   NEXT_PUBLIC_CMS_API_URL  — e.g. https://cms.mozaara.com/api
 *   CMS_API_SECRET           — Internal server-side Bearer token for privileged reads
 */

const CMS_API_URL =
  process.env.NEXT_PUBLIC_CMS_API_URL ||
  process.env.CMS_API_URL ||
  'http://localhost:3001/api'

// Server-side only secret for privileged reads (never exposed to browser)
const CMS_API_SECRET = process.env.CMS_API_SECRET || ''

// ── Shared Fetch Helper ────────────────────────────────────────────────────────

interface FetchOptions extends RequestInit {
  next?: { revalidate?: number | false; tags?: string[] }
}

async function cmsGet<T>(path: string, opts: FetchOptions = {}): Promise<T | null> {
  try {
    const res = await fetch(`${CMS_API_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(CMS_API_SECRET ? { Authorization: `Bearer ${CMS_API_SECRET}` } : {}),
        ...opts.headers,
      },
      ...opts,
    })
    if (!res.ok) {
      console.error(`[CMS] ${res.status} ${res.statusText} → ${path}`)
      return null
    }
    return res.json() as Promise<T>
  } catch (err) {
    console.error(`[CMS] Network error fetching ${path}:`, err)
    return null
  }
}

// ── TypeScript Interfaces ──────────────────────────────────────────────────────

export interface CMSMedia {
  id: string
  url?: string
  filename: string
  mimeType?: string
  filesize?: number
  alt_text?: string
  caption?: string
  credit?: string
  width?: number
  height?: number
  sizes?: {
    thumbnail?: { url: string; width: number; height: number }
    card?: { url: string; width: number; height: number }
    hero?: { url: string; width: number; height: number }
    og?: { url: string; width: number; height: number }
  }
}

export interface CMSAuthor {
  id: string
  name: string
  title: string
  bio?: string
  avatar?: CMSMedia
  linkedin_url?: string
  twitter_handle?: string
  specializations?: Array<{ specialization: string }>
}

export interface ArticleSEO {
  meta_title?: string
  meta_description?: string
  og_image?: CMSMedia
  keywords?: string
  canonical_url?: string
}

export interface Article {
  id: string
  title: string
  slug: string
  subtitle?: string
  excerpt?: string
  content: any // Lexical rich text JSON
  category:
    | 'REIT Update'
    | 'Market Report'
    | 'Infra Alert'
    | 'City Focus'
    | 'Macro Analysis'
    | 'Policy Watch'
    | 'Global Markets'
  published_date: string
  read_time?: string
  author: CMSAuthor
  cover_image?: CMSMedia
  sentiment_score?: number
  is_featured?: boolean
  is_premium?: boolean
  is_breaking?: boolean
  tags?: Array<{ tag: string }>
  target_city?: CityIntelligence
  related_reits?: REITInsight[]
  related_infra?: InfraAlert[]
  seo?: ArticleSEO
  _status: 'draft' | 'published'
  createdAt: string
  updatedAt: string
}

export interface NewsletterEdition {
  id: string
  edition_number: number
  title: string
  subject_line: string
  preview_text?: string
  status: 'draft' | 'scheduled' | 'sent'
  sent_date?: string
  hero_article?: Article
  articles?: Article[]
  content?: any
  open_rate?: number
  click_rate?: number
  _status: 'draft' | 'published'
}

export interface Report {
  id: string
  title: string
  slug: string
  description: string
  published_date: string
  tier: 'Free' | 'Pro' | 'Institutional'
  report_type?: string
  file: CMSMedia
  cover_image?: CMSMedia
  author: CMSAuthor
  size?: string
  page_count?: number
  seo?: ArticleSEO
  _status: 'draft' | 'published'
}

export interface REITInsight {
  id: string
  reit_id: string
  name: string
  ticker: string
  asset_class?: string
  price_live: number
  nav_per_unit: number
  premium_discount_pct: number
  distribution_yield_pct: number
  total_aum_cr?: number
  occupancy_pct?: number
  walb_years?: number
  leasable_area_msft?: number
  '52w_high'?: number
  '52w_low'?: number
  analyst_note?: string
  last_updated?: string
}

export interface InfraAlert {
  id: string
  title: string
  slug: string
  description: string
  alert_type?: string
  cabinet_status: 'Cleared' | 'Proposed' | 'Under Review' | 'Under Construction' | 'Completed'
  corridor_name?: string
  total_length_km?: number
  investment_crore?: number
  expected_completion?: string
  states_covered?: Array<{ state: string }>
  coordinates?: string
  real_estate_impact?: string
  source_url?: string
  cover_image?: CMSMedia
}

export interface CityIntelligence {
  id: string
  name: string
  slug: string
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3'
  state: string
  status: 'Hot' | 'Rising' | 'Stable' | 'Cooling' | 'Watch'
  average_rent: string
  yield_index: string
  circle_rate_gap_pct: number
  avg_price_sqft?: number
  supply_msft?: number
  vacancy_rate_pct?: number
  notes: string
  last_updated?: string
}

export interface MarketIndicator {
  id: string
  indicator_name: string
  slug: string
  category?: string
  value: string
  change_6m: string
  assessment_grade?: 'Positive' | 'Neutral' | 'Negative' | 'Monitoring'
  sparkline_path?: string
  source?: string
  last_updated?: string
}

export interface HomepageSections {
  id: string
  section_name: string
  hero_story?: Article
  featured_stories?: Article[]
  trending_articles?: Article[]
  market_highlights?: MarketIndicator[]
  reit_spotlight?: REITInsight[]
  infra_alert_banner?: InfraAlert
  latest_newsletter?: NewsletterEdition
  editor_note?: string
  last_curated_by?: CMSAuthor
  last_curated_at?: string
}

interface PaginatedResponse<T> {
  docs: T[]
  totalDocs: number
  limit: number
  totalPages: number
  page: number
  pagingCounter: number
  hasPrevPage: boolean
  hasNextPage: boolean
  prevPage: number | null
  nextPage: number | null
}

// ── Article Queries ────────────────────────────────────────────────────────────

/**
 * Fetch all published articles, newest first
 */
export async function getPublishedArticles(
  limit = 20,
  page = 1,
): Promise<PaginatedResponse<Article>> {
  const data = await cmsGet<PaginatedResponse<Article>>(
    `/articles?where[_status][equals]=published&sort=-published_date&limit=${limit}&page=${page}&depth=2`,
    { next: { revalidate: 300, tags: ['articles'] } },
  )
  return data ?? { docs: [], totalDocs: 0, limit, totalPages: 0, page, pagingCounter: 0, hasPrevPage: false, hasNextPage: false, prevPage: null, nextPage: null }
}

/**
 * Fetch articles filtered by category
 */
export async function getArticlesByCategory(
  category: Article['category'],
  limit = 10,
): Promise<Article[]> {
  const data = await cmsGet<PaginatedResponse<Article>>(
    `/articles?where[_status][equals]=published&where[category][equals]=${encodeURIComponent(category)}&sort=-published_date&limit=${limit}&depth=2`,
    { next: { revalidate: 300, tags: ['articles', `articles-${category}`] } },
  )
  return data?.docs ?? []
}

/**
 * Fetch featured articles for homepage hero
 */
export async function getFeaturedArticles(limit = 5): Promise<Article[]> {
  const data = await cmsGet<PaginatedResponse<Article>>(
    `/articles?where[_status][equals]=published&where[is_featured][equals]=true&sort=-published_date&limit=${limit}&depth=2`,
    { next: { revalidate: 120, tags: ['articles', 'featured'] } },
  )
  return data?.docs ?? []
}

/**
 * Fetch a single article by its URL slug (with full depth for related content)
 */
export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const data = await cmsGet<PaginatedResponse<Article>>(
    `/articles?where[_status][equals]=published&where[slug][equals]=${encodeURIComponent(slug)}&depth=3&limit=1`,
    { next: { revalidate: 60, tags: [`article-${slug}`] } },
  )
  return data?.docs?.[0] ?? null
}

/**
 * Fetch breaking news articles
 */
export async function getBreakingArticles(): Promise<Article[]> {
  const data = await cmsGet<PaginatedResponse<Article>>(
    `/articles?where[_status][equals]=published&where[is_breaking][equals]=true&sort=-published_date&limit=3&depth=1`,
    { next: { revalidate: 60, tags: ['articles', 'breaking'] } },
  )
  return data?.docs ?? []
}

// ── Newsletter Queries ─────────────────────────────────────────────────────────

export async function getLatestNewsletterEdition(): Promise<NewsletterEdition | null> {
  const data = await cmsGet<PaginatedResponse<NewsletterEdition>>(
    `/newsletter-editions?where[status][equals]=sent&sort=-sent_date&limit=1&depth=2`,
    { next: { revalidate: 600, tags: ['newsletter'] } },
  )
  return data?.docs?.[0] ?? null
}

export async function getNewsletterEditions(limit = 12): Promise<NewsletterEdition[]> {
  const data = await cmsGet<PaginatedResponse<NewsletterEdition>>(
    `/newsletter-editions?where[status][equals]=sent&sort=-sent_date&limit=${limit}&depth=1`,
    { next: { revalidate: 600, tags: ['newsletter'] } },
  )
  return data?.docs ?? []
}

// ── Report Queries ─────────────────────────────────────────────────────────────

export async function getReports(tier?: Report['tier'], limit = 20): Promise<Report[]> {
  const tierFilter = tier ? `&where[tier][equals]=${encodeURIComponent(tier)}` : ''
  const data = await cmsGet<PaginatedResponse<Report>>(
    `/reports?where[_status][equals]=published${tierFilter}&sort=-published_date&limit=${limit}&depth=2`,
    { next: { revalidate: 600, tags: ['reports'] } },
  )
  return data?.docs ?? []
}

export async function getReportBySlug(slug: string): Promise<Report | null> {
  const data = await cmsGet<PaginatedResponse<Report>>(
    `/reports?where[_status][equals]=published&where[slug][equals]=${encodeURIComponent(slug)}&depth=2&limit=1`,
    { next: { revalidate: 300, tags: [`report-${slug}`] } },
  )
  return data?.docs?.[0] ?? null
}

// ── REIT Queries ───────────────────────────────────────────────────────────────

export async function getREITInsights(limit = 50): Promise<REITInsight[]> {
  const data = await cmsGet<PaginatedResponse<REITInsight>>(
    `/reit-insights?sort=ticker&limit=${limit}`,
    { cache: 'no-store' }, // Real-time — bypass ISR cache
  )
  return data?.docs ?? []
}

export async function getREITByTicker(ticker: string): Promise<REITInsight | null> {
  const data = await cmsGet<PaginatedResponse<REITInsight>>(
    `/reit-insights?where[ticker][equals]=${encodeURIComponent(ticker.toUpperCase())}&limit=1`,
    { next: { revalidate: 30 } },
  )
  return data?.docs?.[0] ?? null
}

// ── Infra Alert Queries ────────────────────────────────────────────────────────

export async function getInfraAlerts(
  status?: InfraAlert['cabinet_status'],
  limit = 20,
): Promise<InfraAlert[]> {
  const statusFilter = status ? `&where[cabinet_status][equals]=${encodeURIComponent(status)}` : ''
  const data = await cmsGet<PaginatedResponse<InfraAlert>>(
    `/infra-alerts?sort=-createdAt${statusFilter}&limit=${limit}&depth=1`,
    { next: { revalidate: 300, tags: ['infra-alerts'] } },
  )
  return data?.docs ?? []
}

export async function getInfraAlertBySlug(slug: string): Promise<InfraAlert | null> {
  const data = await cmsGet<PaginatedResponse<InfraAlert>>(
    `/infra-alerts?where[slug][equals]=${encodeURIComponent(slug)}&limit=1`,
    { next: { revalidate: 300, tags: [`infra-${slug}`] } },
  )
  return data?.docs?.[0] ?? null
}

// ── City Intelligence Queries ──────────────────────────────────────────────────

export async function getCityIntelligence(limit = 30): Promise<CityIntelligence[]> {
  const data = await cmsGet<PaginatedResponse<CityIntelligence>>(
    `/city-intelligence?sort=name&limit=${limit}`,
    { next: { revalidate: 3600, tags: ['cities'] } },
  )
  return data?.docs ?? []
}

export async function getCityBySlug(slug: string): Promise<CityIntelligence | null> {
  const data = await cmsGet<PaginatedResponse<CityIntelligence>>(
    `/city-intelligence?where[slug][equals]=${encodeURIComponent(slug)}&limit=1`,
    { next: { revalidate: 3600, tags: [`city-${slug}`] } },
  )
  return data?.docs?.[0] ?? null
}

// ── Market Research Queries ────────────────────────────────────────────────────

export async function getMarketIndicators(limit = 20): Promise<MarketIndicator[]> {
  const data = await cmsGet<PaginatedResponse<MarketIndicator>>(
    `/market-research?sort=category&limit=${limit}`,
    { next: { revalidate: 1800, tags: ['market-research'] } },
  )
  return data?.docs ?? []
}

// ── Homepage Queries ───────────────────────────────────────────────────────────

/**
 * Fetch the primary homepage editorial curation config
 * This is the single source of truth for what appears on the homepage
 */
export async function getHomepageSections(): Promise<HomepageSections | null> {
  const data = await cmsGet<PaginatedResponse<HomepageSections>>(
    `/homepage-sections?limit=1&depth=3`,
    { next: { revalidate: 120, tags: ['homepage'] } },
  )
  return data?.docs?.[0] ?? null
}

// ── Author Queries ─────────────────────────────────────────────────────────────

export async function getAuthors(): Promise<CMSAuthor[]> {
  const data = await cmsGet<PaginatedResponse<CMSAuthor>>(
    `/authors?where[is_active][equals]=true&sort=name&depth=1`,
    { next: { revalidate: 3600, tags: ['authors'] } },
  )
  return data?.docs ?? []
}

// ── Utility: Check if CMS is reachable ────────────────────────────────────────

export async function pingCMS(): Promise<boolean> {
  try {
    const res = await fetch(`${CMS_API_URL}/globals`, {
      method: 'HEAD',
      cache: 'no-store',
    })
    return res.ok || res.status === 401
  } catch {
    return false
  }
}
