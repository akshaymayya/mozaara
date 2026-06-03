import type { CollectionConfig } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { isAdmin, isAdminOrEditor, isPublicRead } from './access'

export const NewsletterEditions: CollectionConfig = {
  slug: 'newsletter-editions',
  admin: {
    useAsTitle: 'title',
    description: 'Curated weekly dispatch editions sent to subscribers',
    defaultColumns: ['edition_number', 'title', 'status', 'sent_date'],
    group: 'Editorial Content',
  },
  versions: {
    drafts: {
      autosave: { interval: 3000 },
    },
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
      type: 'row',
      fields: [
        {
          name: 'edition_number',
          type: 'number',
          required: true,
          unique: true,
          admin: { description: 'Sequential edition number (e.g. 42)' },
        },
        {
          name: 'status',
          type: 'select',
          defaultValue: 'draft',
          options: [
            { label: '📝 Draft', value: 'draft' },
            { label: '📅 Scheduled', value: 'scheduled' },
            { label: '✅ Sent', value: 'sent' },
          ],
        },
      ],
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'Internal title for this edition' },
    },
    {
      name: 'subject_line',
      type: 'text',
      required: true,
      admin: { description: 'Email subject line shown in subscriber inbox' },
    },
    {
      name: 'preview_text',
      type: 'text',
      admin: { description: 'Preview snippet shown below subject in email clients' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'sent_date',
          type: 'date',
          admin: {
            date: { pickerAppearance: 'dayAndTime' },
            description: 'Date/time this edition was dispatched',
          },
        },
        {
          name: 'subscriber_count',
          type: 'number',
          admin: { description: 'Number of subscribers at time of dispatch' },
        },
      ],
    },
    {
      name: 'hero_article',
      type: 'relationship',
      relationTo: 'articles',
      admin: { description: 'Lead story featured at the top of this edition' },
    },
    {
      name: 'articles',
      type: 'relationship',
      relationTo: 'articles',
      hasMany: true,
      admin: { description: 'All articles included in this edition (ordered)' },
    },
    {
      name: 'content',
      type: 'richText',
      editor: lexicalEditor({}),
      admin: { description: 'Editor notes or custom intro copy for this edition' },
    },
    {
      label: 'Email Metrics',
      type: 'collapsible',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'open_rate',
              type: 'number',
              admin: { description: 'Open rate % after dispatch' },
            },
            {
              name: 'click_rate',
              type: 'number',
              admin: { description: 'Click-through rate %' },
            },
            {
              name: 'unsubscribe_count',
              type: 'number',
              admin: { description: 'Total unsubscribes after this edition' },
            },
          ],
        },
      ],
    },
  ],
}
