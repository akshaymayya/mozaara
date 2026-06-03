import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, isAnyStaff, isPublicReadOpen } from './access'

export const REITInsights: CollectionConfig = {
  slug: 'reit-insights',
  admin: {
    useAsTitle: 'ticker',
    description: 'Live REIT instrument analytics — price, NAV, yield, AUM, occupancy',
    defaultColumns: ['ticker', 'name', 'price_live', 'distribution_yield_pct', 'premium_discount_pct'],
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
          name: 'ticker',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { description: 'NSE/BSE ticker symbol (e.g. NEXUS, MINDSPACE)' },
        },
        {
          name: 'reit_id',
          type: 'text',
          required: true,
          unique: true,
          admin: { description: 'Internal REIT identifier (e.g. nexus-reit)' },
        },
      ],
    },
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: { description: 'Full legal name of the REIT' },
    },
    {
      name: 'asset_class',
      type: 'select',
      options: [
        { label: '🏢 Office', value: 'Office' },
        { label: '🛍️ Retail', value: 'Retail' },
        { label: '🏭 Industrial / Logistics', value: 'Industrial' },
        { label: '🏨 Hospitality', value: 'Hospitality' },
        { label: '🏗️ Mixed Use', value: 'Mixed Use' },
      ],
      admin: { description: 'Primary asset class of this REIT' },
    },
    // ── Price Metrics ─────────────────────────────────────────────────────────
    {
      label: 'Price & Valuation Metrics',
      type: 'collapsible',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'price_live',
              type: 'number',
              required: true,
              admin: { description: 'Current market price (₹ per unit)' },
            },
            {
              name: 'nav_per_unit',
              type: 'number',
              required: true,
              admin: { description: 'NAV per unit (₹) — from latest SEBI disclosure' },
            },
            {
              name: 'premium_discount_pct',
              type: 'number',
              required: true,
              admin: { description: 'Premium (+) or discount (-) to NAV (%)' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'distribution_yield_pct',
              type: 'number',
              required: true,
              admin: { description: 'Trailing 12-month distribution yield (%)' },
            },
            {
              name: 'total_aum_cr',
              type: 'number',
              admin: { description: 'Total AUM in ₹ Crore' },
            },
            {
              name: '52w_high',
              type: 'number',
              admin: { description: '52-week high price (₹)' },
            },
            {
              name: '52w_low',
              type: 'number',
              admin: { description: '52-week low price (₹)' },
            },
          ],
        },
      ],
    },
    // ── Operational Metrics ───────────────────────────────────────────────────
    {
      label: 'Operational Metrics',
      type: 'collapsible',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'occupancy_pct',
              type: 'number',
              admin: { description: 'Portfolio occupancy rate (%)' },
            },
            {
              name: 'walb_years',
              type: 'number',
              admin: { description: 'Weighted Average Lease Expiry (years)' },
            },
            {
              name: 'leasable_area_msft',
              type: 'number',
              admin: { description: 'Total leasable area in million sq ft' },
            },
          ],
        },
      ],
    },
    // ── Analyst View ─────────────────────────────────────────────────────────
    {
      name: 'analyst_note',
      type: 'textarea',
      admin: { description: 'Short internal analyst commentary on this REIT' },
    },
    {
      name: 'last_updated',
      type: 'date',
      admin: {
        description: 'When this data was last refreshed',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
  ],
}
