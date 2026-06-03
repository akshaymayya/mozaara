import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, isAnyStaff, isPublicReadOpen } from './access'

export const CityIntelligence: CollectionConfig = {
  slug: 'city-intelligence',
  admin: {
    useAsTitle: 'name',
    description: 'Regional city profiles — circle rate gaps, rental yields, and market status',
    defaultColumns: ['name', 'tier', 'yield_index', 'circle_rate_gap_pct'],
    group: 'Research & Data',
  },
  access: {
    read: isPublicReadOpen,
    create: isAnyStaff,
    update: isAnyStaff,
    delete: isAdmin,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          admin: { description: 'City name (e.g. Bengaluru, Hyderabad, Mangalore)' },
        },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          index: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'tier',
          type: 'select',
          options: [
            { label: 'Tier 1 — Metro', value: 'Tier 1' },
            { label: 'Tier 2 — Major City', value: 'Tier 2' },
            { label: 'Tier 3 — Emerging', value: 'Tier 3' },
          ],
          required: true,
        },
        {
          name: 'state',
          type: 'text',
          required: true,
          admin: { description: 'State this city belongs to' },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          options: [
            { label: '🔥 Hot Market', value: 'Hot' },
            { label: '📈 Rising', value: 'Rising' },
            { label: '🟡 Stable', value: 'Stable' },
            { label: '📉 Cooling', value: 'Cooling' },
            { label: '👀 Watch List', value: 'Watch' },
          ],
        },
      ],
    },
    // ── Market Metrics ────────────────────────────────────────────────────────
    {
      label: 'Market Metrics',
      type: 'collapsible',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'average_rent',
              type: 'text',
              required: true,
              admin: { description: 'Average commercial rent (e.g. "₹85–120/sqft/month")' },
            },
            {
              name: 'yield_index',
              type: 'text',
              required: true,
              admin: { description: 'Rental yield index (e.g. "6.2%–8.8%")' },
            },
            {
              name: 'circle_rate_gap_pct',
              type: 'number',
              required: true,
              admin: { description: 'Gap between market price and circle rate (%)' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'avg_price_sqft',
              type: 'number',
              admin: { description: 'Average price per sq ft (₹)' },
            },
            {
              name: 'supply_msft',
              type: 'number',
              admin: { description: 'Total leasable supply in million sq ft' },
            },
            {
              name: 'vacancy_rate_pct',
              type: 'number',
              admin: { description: 'Current vacancy rate (%)' },
            },
          ],
        },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
      required: true,
      admin: { description: 'Editorial analysis and market commentary for this city' },
    },
    {
      name: 'last_updated',
      type: 'date',
      admin: { date: { pickerAppearance: 'dayOnly' } },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }: any) => {
        if (data?.name && !data?.slug) {
          data.slug = data.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
        }
        return data
      },
    ],
  },
}
