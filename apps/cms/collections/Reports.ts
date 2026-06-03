import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, isPublicRead } from './access'

export const Reports: CollectionConfig = {
  slug: 'reports',
  admin: {
    useAsTitle: 'title',
    description: 'RERA filings, SEBI disclosures, and comparable transaction research PDFs',
    defaultColumns: ['title', 'tier', 'published_date', '_status'],
    group: 'Research & Data',
  },
  versions: {
    drafts: { autosave: { interval: 5000 } },
    maxPerDoc: 10,
  },
  access: {
    read: isPublicRead,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
      admin: { description: 'Short summary of what this report covers (shown in report cards)' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'published_date',
          type: 'date',
          required: true,
        },
        {
          name: 'tier',
          type: 'select',
          defaultValue: 'Free',
          required: true,
          options: [
            { label: '🆓 Free', value: 'Free' },
            { label: '⭐ Pro', value: 'Pro' },
            { label: '🏛️ Institutional', value: 'Institutional' },
          ],
        },
        {
          name: 'report_type',
          type: 'select',
          options: [
            { label: 'Transaction Comparable', value: 'Transaction Comparable' },
            { label: 'RERA Filing', value: 'RERA Filing' },
            { label: 'SEBI Disclosure', value: 'SEBI Disclosure' },
            { label: 'Sector Analysis', value: 'Sector Analysis' },
            { label: 'City Report', value: 'City Report' },
            { label: 'Annual Review', value: 'Annual Review' },
          ],
        },
      ],
    },
    {
      name: 'cover_image',
      type: 'relationship',
      relationTo: 'media',
      admin: { description: 'Thumbnail image displayed on the report card' },
    },
    {
      name: 'file',
      type: 'relationship',
      relationTo: 'media',
      required: true,
      admin: { description: 'Primary PDF document for this report' },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'authors',
      required: true,
    },
    {
      name: 'size',
      type: 'text',
      admin: { description: 'File size label for display (e.g. "2.4 MB")' },
    },
    {
      name: 'page_count',
      type: 'number',
      admin: { description: 'Number of pages in the report' },
    },
    {
      label: 'SEO',
      type: 'collapsible',
      fields: [
        {
          name: 'seo',
          type: 'group',
          fields: [
            { name: 'meta_title', type: 'text' },
            { name: 'meta_description', type: 'textarea' },
            { name: 'og_image', type: 'relationship', relationTo: 'media' },
          ],
        },
      ],
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }: any) => {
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
