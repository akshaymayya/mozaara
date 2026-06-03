import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, isPublicReadOpen } from './access'

export const HomepageSections: CollectionConfig = {
  slug: 'homepage-sections',
  admin: {
    useAsTitle: 'section_name',
    description: 'Editorial curation of homepage featured stories and market highlights',
    group: 'Editorial Content',
  },
  access: {
    read: isPublicReadOpen,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'section_name',
      type: 'text',
      required: true,
      unique: true,
      admin: { description: 'Internal identifier for this section slot (e.g. "Main Homepage")' },
    },
    // ── Hero Featured Story ───────────────────────────────────────────────────
    {
      name: 'hero_story',
      type: 'relationship',
      relationTo: 'articles',
      admin: {
        description: '⭐ HERO SLOT — The single featured article displayed prominently at the top',
      },
    },
    // ── Secondary Featured Stories ────────────────────────────────────────────
    {
      name: 'featured_stories',
      type: 'relationship',
      relationTo: 'articles',
      hasMany: true,
      admin: {
        description: 'Secondary featured articles shown below the hero (typically 3-4 stories)',
      },
    },
    // ── Trending ─────────────────────────────────────────────────────────────
    {
      name: 'trending_articles',
      type: 'relationship',
      relationTo: 'articles',
      hasMany: true,
      admin: {
        description: 'Articles displayed in the "Trending This Week" sidebar module',
      },
    },
    // ── Market Highlights ─────────────────────────────────────────────────────
    {
      name: 'market_highlights',
      type: 'relationship',
      relationTo: 'market-research',
      hasMany: true,
      admin: {
        description: 'Market indicators displayed in the live data ticker strip',
      },
    },
    // ── REIT Spotlight ────────────────────────────────────────────────────────
    {
      name: 'reit_spotlight',
      type: 'relationship',
      relationTo: 'reit-insights',
      hasMany: true,
      admin: {
        description: 'REIT instruments highlighted in the homepage REIT snapshot module (max 4)',
      },
    },
    // ── Infra Alert Banner ────────────────────────────────────────────────────
    {
      name: 'infra_alert_banner',
      type: 'relationship',
      relationTo: 'infra-alerts',
      admin: {
        description: 'Infrastructure alert shown in the breaking news banner at page top',
      },
    },
    // ── Latest Newsletter ─────────────────────────────────────────────────────
    {
      name: 'latest_newsletter',
      type: 'relationship',
      relationTo: 'newsletter-editions',
      admin: {
        description: 'Latest newsletter edition card shown at homepage bottom CTA',
      },
    },
    // ── Editorial Note ────────────────────────────────────────────────────────
    {
      name: 'editor_note',
      type: 'textarea',
      admin: {
        description: 'Optional editors note displayed beneath the hero section',
      },
    },
    {
      name: 'last_curated_by',
      type: 'relationship',
      relationTo: 'authors',
      admin: {
        description: 'Editor who last curated this homepage section',
      },
    },
    {
      name: 'last_curated_at',
      type: 'date',
      admin: {
        date: { pickerAppearance: 'dayAndTime' },
        description: 'When the homepage was last curated',
      },
    },
  ],
}
