import type { CollectionConfig } from 'payload'
import { isAdmin, isAuthenticated, isPublicReadOpen } from './access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    description: 'Images, PDFs, charts, and report attachments (served via Cloudflare R2)',
    group: 'Assets',
    defaultColumns: ['filename', 'alt_text', 'mimeType', 'filesize'],
  },
  upload: {
    // Static dir is used for local dev; in production Cloudflare R2 S3 plugin takes over
    staticDir: '../uploads',
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 300,
        position: 'centre',
      },
      {
        name: 'card',
        width: 768,
        height: 512,
        position: 'centre',
      },
      {
        name: 'hero',
        width: 1440,
        height: 810,
        position: 'centre',
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        position: 'centre',
      },
    ],
    adminThumbnail: 'thumbnail',
    mimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/svg+xml',
      'application/pdf',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ],
  },
  access: {
    read: isPublicReadOpen,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'alt_text',
      type: 'text',
      admin: { description: 'Accessible alt text for images (required for SEO)' },
    },
    {
      name: 'caption',
      type: 'text',
      admin: { description: 'Image caption displayed below the image in articles' },
    },
    {
      name: 'credit',
      type: 'text',
      admin: { description: 'Photo credit / source attribution' },
    },
    {
      name: 'tags',
      type: 'array',
      admin: { description: 'Tags for organizing the media library' },
      fields: [{ name: 'tag', type: 'text' }],
    },
  ],
}
