/**
 * Quick check that DATABASE_URL in .env.local can connect.
 * Run: npm run db:check
 */
import { readFileSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import pg from 'pg'

const __dirname = dirname(fileURLToPath(import.meta.url))
const envPath = resolve(__dirname, '../.env.local')

if (!existsSync(envPath)) {
  console.error('Missing apps/cms/.env.local — copy from .env.example')
  process.exit(1)
}

const env = readFileSync(envPath, 'utf8')
const match = env.match(/^DATABASE_URL=(.+)$/m)
const url = match?.[1]?.trim().replace(/^["']|["']$/g, '')

if (!url) {
  console.error('DATABASE_URL not set in .env.local')
  process.exit(1)
}

console.log('Testing:', url.replace(/:[^:@]+@/, ':****@'))

const client = new pg.Client({ connectionString: url })
try {
  await client.connect()
  await client.query('SELECT 1')
  console.log('OK — Postgres is reachable. Run: npm run migrate')
  process.exit(0)
} catch (err) {
  console.error('FAILED —', err.message)
  console.error(`
Fix DATABASE_URL in apps/cms/.env.local:

  • Docker (port 5433):  cd apps/cms && npm run db:up
                         DATABASE_URL=postgresql://postgres:postgrespassword@127.0.0.1:5433/re_intelligence

  • Local Postgres (5432): use YOUR installed password
                         DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@127.0.0.1:5432/postgres

  • Supabase: paste the full string from Project Settings → Database
`)
  process.exit(1)
} finally {
  await client.end().catch(() => {})
}
