import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, isAnyStaff, isPublicReadOpen } from './access'

export const MarketResearch: CollectionConfig = {
  slug: 'market-research',
  admin: {
    useAsTitle: 'indicator_name',
    description: 'Macro indicator tables — RBI rates, CPI, GDP, construction cost indices',
    defaultColumns: ['indicator_name', 'value', 'change_6m', 'assessment_grade'],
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
      name: 'indicator_name',
      type: 'text',
      required: true,
      admin: { description: 'e.g. "RBI Repo Rate", "CPI Inflation", "Nifty Realty Index"' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'Monetary Policy', value: 'Monetary Policy' },
        { label: 'Inflation', value: 'Inflation' },
        { label: 'GDP & Growth', value: 'GDP & Growth' },
        { label: 'Real Estate Index', value: 'Real Estate Index' },
        { label: 'Construction Costs', value: 'Construction Costs' },
        { label: 'Foreign Investment', value: 'Foreign Investment' },
        { label: 'Infrastructure Spend', value: 'Infrastructure Spend' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'value',
          type: 'text',
          required: true,
          admin: { description: 'Current value with unit (e.g. "6.50%", "₹8,200/sqft")' },
        },
        {
          name: 'change_6m',
          type: 'text',
          required: true,
          admin: { description: '6-month change (e.g. "+0.25 bps", "-2.1%")' },
        },
        {
          name: 'assessment_grade',
          type: 'select',
          options: [
            { label: '🟢 Positive', value: 'Positive' },
            { label: '🟡 Neutral', value: 'Neutral' },
            { label: '🔴 Negative', value: 'Negative' },
            { label: '📊 Monitoring', value: 'Monitoring' },
          ],
        },
      ],
    },
    {
      name: 'sparkline_path',
      type: 'text',
      admin: {
        description: 'SVG path data string for the mini sparkline chart (optional)',
      },
    },
    {
      name: 'source',
      type: 'text',
      admin: { description: 'Data source attribution (e.g. "RBI Monetary Policy Committee")' },
    },
    {
      name: 'last_updated',
      type: 'date',
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }: any) => {
        if (data?.indicator_name && !data?.slug) {
          data.slug = data.indicator_name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
        }
        return data
      },
    ],
  },
}
