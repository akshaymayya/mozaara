import { buildConfig } from 'payload'
import path from 'path'
import { fileURLToPath } from 'url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'
// Uncomment when Cloudflare R2 credentials are configured:
// import { s3Storage } from '@payloadcms/storage-s3'

// ── Collections ───────────────────────────────────────────────────────────────
import { Articles } from './collections/Articles'
import { NewsletterEditions } from './collections/NewsletterEditions'
import { Reports } from './collections/Reports'
import { REITInsights } from './collections/REITInsights'
import { InfraAlerts } from './collections/InfraAlerts'
import { CityIntelligence } from './collections/CityIntelligence'
import { MarketResearch } from './collections/MarketResearch'
import { Authors } from './collections/Authors'
import { Media } from './collections/Media'
import { HomepageSections } from './collections/HomepageSections'
import { Users } from './collections/Users'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// ── Allowed Origins (CORS / CSRF) ─────────────────────────────────────────────
const allowedOrigins = [
  process.env.NEXT_PUBLIC_APP_URL,
  process.env.CMS_FRONTEND_URL,
  'http://localhost:3000',
  'http://localhost:3001',
  'https://mozaara.com',
  'https://app.mozaara.com',
  'https://reintelligence.in',
  'https://app.reintelligence.in',
].filter(Boolean) as string[]

/** Local dev: USE_SQLITE=true needs no Postgres/Docker. Production: Postgres + DATABASE_URL. */
const useSqlite =
  process.env.USE_SQLITE === 'true' ||
  process.env.DATABASE_URL?.startsWith('file:')

const sqlitePath =
  process.env.DATABASE_URL?.startsWith('file:') ?
    process.env.DATABASE_URL
  : `file:${path.resolve(__dirname, '.data/payload.db')}`

export default buildConfig({
  // ── Server ─────────────────────────────────────────────────────────────────
  serverURL: process.env.CMS_URL || 'http://localhost:3001',
  secret: process.env.PAYLOAD_SECRET || 'CHANGE_THIS_INSECURE_DEFAULT_SECRET',

  // ── Admin Panel Config ─────────────────────────────────────────────────────
  admin: {
    user: 'users',

    meta: {
      titleSuffix: '— Mozaara Editorial',
      description: 'Mozaara Internal Editorial Control Panel',
    },

    // Lock out the admin panel to authenticated users only
    // Public access at /admin is blocked — users must log in
  },

  // ── Global Rich Text Editor ────────────────────────────────────────────────
  editor: lexicalEditor({}),

  // ── Database ───────────────────────────────────────────────────────────────
  db:
    useSqlite ?
      sqliteAdapter({
        client: { url: sqlitePath },
      })
    : postgresAdapter({
        pool: {
          connectionString: process.env.DATABASE_URL || '',
        },
        push: true,
      }),

  // ── CORS — Only allow requests from the Mozaara frontend ─────────────────
  cors: allowedOrigins,

  // ── CSRF — Protect mutation endpoints ─────────────────────────────────────
  csrf: allowedOrigins,

  // ── File Upload Limits ────────────────────────────────────────────────────
  upload: {
    limits: {
      fileSize: 50_000_000, // 50 MB max upload
    },
  },

  // ── Email (optional — plug in Resend or SMTP for password resets) ─────────
  // email: resendAdapter({ defaultFromAddress: 'noreply@mozaara.com', ... }),

  // ── Storage Plugins ───────────────────────────────────────────────────────
  // Uncomment the s3Storage plugin once R2 credentials are configured in .env
  plugins: [
    // s3Storage({
    //   collections: {
    //     media: {
    //       prefix: 'media',
    //       generateFileURL: ({ filename, prefix }) =>
    //         `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/${prefix}/${filename}`,
    //     },
    //   },
    //   bucket: process.env.CLOUDFLARE_R2_BUCKET || '',
    //   config: {
    //     credentials: {
    //       accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY || '',
    //       secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY || '',
    //     },
    //     region: 'auto',
    //     endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
    //   },
    // }),
  ],

  // ── Collections ───────────────────────────────────────────────────────────
  collections: [
    // Editorial content
    Articles,
    NewsletterEditions,
    Reports,
    HomepageSections,
    Authors,

    // Research & market data
    REITInsights,
    InfraAlerts,
    CityIntelligence,
    MarketResearch,

    // Assets
    Media,

    // Administration
    Users,
  ],

  // ── TypeScript Code Generation ────────────────────────────────────────────
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },

  // ── GraphQL ───────────────────────────────────────────────────────────────
  graphQL: {
    disable: false,
  },

  sharp,
})
