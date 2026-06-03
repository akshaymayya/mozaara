import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, isPublicReadOpen } from './access'

export const Authors: CollectionConfig = {
  slug: 'authors',
  admin: {
    useAsTitle: 'name',
    description: 'Internal editorial team profiles linked to articles and reports',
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
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
        {
          name: 'title',
          type: 'text',
          required: true,
          admin: { description: 'e.g. "Senior Real Estate Analyst"' },
        },
      ],
    },
    {
      name: 'avatar',
      type: 'relationship',
      relationTo: 'media',
      admin: { description: 'Headshot displayed on article bylines (400×400px recommended)' },
    },
    {
      name: 'bio',
      type: 'textarea',
      admin: { description: 'Short author bio (1-3 sentences, shown on article pages)' },
    },
    {
      name: 'email',
      type: 'email',
      admin: { description: 'Internal email (not displayed publicly)' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'linkedin_url',
          type: 'text',
          admin: { description: 'LinkedIn profile URL' },
        },
        {
          name: 'twitter_handle',
          type: 'text',
          admin: { description: 'X/Twitter handle without @' },
        },
      ],
    },
    {
      name: 'specializations',
      type: 'array',
      admin: { description: 'Areas of expertise for this author' },
      fields: [
        {
          name: 'specialization',
          type: 'select',
          options: [
            { label: 'REIT Analysis', value: 'REIT Analysis' },
            { label: 'Infrastructure', value: 'Infrastructure' },
            { label: 'Macro Economics', value: 'Macro Economics' },
            { label: 'Policy & Regulation', value: 'Policy & Regulation' },
            { label: 'GIS & Spatial Data', value: 'GIS & Spatial Data' },
            { label: 'Commercial Real Estate', value: 'Commercial Real Estate' },
            { label: 'Residential Markets', value: 'Residential Markets' },
          ],
        },
      ],
    },
    {
      name: 'is_active',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Uncheck to hide this author from new article assignment dropdowns' },
    },
  ],
}
