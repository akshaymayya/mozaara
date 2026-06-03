import type { CollectionConfig } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { isAdmin, isAdminOrEditor, isPublicRead } from './access'

export const Articles: CollectionConfig = {
  slug: 'articles',
  admin: {
    useAsTitle: 'title',
    description: 'Weekly briefings, macro summaries, and market news dispatches',
    defaultColumns: ['title', 'category', 'author', 'published_date', '_status'],
    group: 'Editorial Content',
    listSearchableFields: ['title', 'slug', 'subtitle'],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 3000,
      },
    },
    maxPerDoc: 25,
  },
  access: {
    read: isPublicRead,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    // ── Title & Slug ──────────────────────────────────────────────────────────
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'Headline of the article (displayed as H1)' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        description: 'URL-safe identifier — auto-generated from title if left blank',
      },
    },
    {
      name: 'subtitle',
      type: 'text',
      admin: { description: 'Deck displayed beneath the headline' },
    },
    // ── Taxonomy ──────────────────────────────────────────────────────────────
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          type: 'select',
          required: true,
          options: [
            { label: '🏢 REIT Update', value: 'REIT Update' },
            { label: '📊 Market Report', value: 'Market Report' },
            { label: '🚧 Infra Alert', value: 'Infra Alert' },
            { label: '🏙️ City Focus', value: 'City Focus' },
            { label: '📈 Macro Analysis', value: 'Macro Analysis' },
            { label: '🏛️ Policy Watch', value: 'Policy Watch' },
            { label: '🌐 Global Markets', value: 'Global Markets' },
          ],
        },
        {
          name: 'author',
          type: 'relationship',
          relationTo: 'authors',
          required: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'published_date',
          type: 'date',
          required: true,
          admin: {
            date: { pickerAppearance: 'dayAndTime' },
          },
        },
        {
          name: 'read_time',
          type: 'text',
          admin: { description: 'e.g. "5 min read"' },
        },
        {
          name: 'sentiment_score',
          type: 'number',
          min: -1,
          max: 1,
          admin: { description: 'Sentiment: -1 (bearish) → 0 (neutral) → 1 (bullish)' },
        },
      ],
    },
    // ── Cover Image ───────────────────────────────────────────────────────────
    {
      name: 'cover_image',
      type: 'relationship',
      relationTo: 'media',
      admin: { description: 'Hero/cover image displayed at the top of the article' },
    },
    // ── Body ─────────────────────────────────────────────────────────────────
    {
      name: 'content',
      type: 'richText',
      editor: lexicalEditor({}),
      required: true,
      admin: { description: 'Full article body — supports headings, tables, embeds' },
    },
    {
      name: 'excerpt',
      type: 'textarea',
      admin: { description: 'Short 1-2 sentence summary shown in article cards (max 200 chars)' },
    },
    // ── Tags ─────────────────────────────────────────────────────────────────
    {
      name: 'tags',
      type: 'array',
      admin: { description: 'Free-form tags for filtering and search' },
      fields: [
        {
          name: 'tag',
          type: 'text',
        },
      ],
    },
    // ── Flags ────────────────────────────────────────────────────────────────
    {
      type: 'row',
      fields: [
        {
          name: 'is_featured',
          type: 'checkbox',
          defaultValue: false,
          admin: { description: 'Pin to the featured slot on the homepage' },
        },
        {
          name: 'is_premium',
          type: 'checkbox',
          defaultValue: false,
          admin: { description: 'Restrict to Pro/Institutional subscribers' },
        },
        {
          name: 'is_breaking',
          type: 'checkbox',
          defaultValue: false,
          admin: { description: 'Show breaking news banner' },
        },
      ],
    },
    // ── Relations ────────────────────────────────────────────────────────────
    {
      label: 'Related Content',
      type: 'collapsible',
      fields: [
        {
          name: 'target_city',
          type: 'relationship',
          relationTo: 'city-intelligence',
          admin: { description: 'Link to a city intelligence profile' },
        },
        {
          name: 'related_reits',
          type: 'relationship',
          relationTo: 'reit-insights',
          hasMany: true,
          admin: { description: 'Tag relevant REIT instruments' },
        },
        {
          name: 'related_infra',
          type: 'relationship',
          relationTo: 'infra-alerts',
          hasMany: true,
          admin: { description: 'Tag relevant infrastructure corridors' },
        },
      ],
    },
    // ── SEO ──────────────────────────────────────────────────────────────────
    {
      label: 'SEO & Open Graph',
      type: 'collapsible',
      fields: [
        {
          name: 'seo',
          type: 'group',
          fields: [
            {
              name: 'meta_title',
              type: 'text',
              admin: { description: 'Page <title> for search engines (max 60 chars)' },
            },
            {
              name: 'meta_description',
              type: 'textarea',
              admin: { description: 'Meta description shown in Google results (max 160 chars)' },
            },
            {
              name: 'og_image',
              type: 'relationship',
              relationTo: 'media',
              admin: { description: 'Open Graph image for X/LinkedIn cards (1200×630px)' },
            },
            {
              name: 'keywords',
              type: 'text',
              admin: { description: 'Comma-separated focus keywords' },
            },
            {
              name: 'canonical_url',
              type: 'text',
              admin: { description: 'Override canonical URL if article is a reprint' },
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }: any) => {
        // Auto-generate URL slug from title
        if (data?.title && !data?.slug) {
          data.slug = data.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
        }
        return data
      },
    ],
  },
}
