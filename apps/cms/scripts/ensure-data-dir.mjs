import { mkdirSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../.data')
if (!existsSync(dir)) {
  mkdirSync(dir, { recursive: true })
  console.log('Created', dir)
}
