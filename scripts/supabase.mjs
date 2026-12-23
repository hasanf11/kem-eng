/**
 * Runs the site's commands against KEM's Supabase project, with the keys in .env.supabase only.
 *   node scripts/supabase.mjs setup   prepare the database, storage, projects and first administrator
 *   node scripts/supabase.mjs start   run the website and the admin locally on that database
 */
import { spawnSync } from 'child_process'
import { randomBytes } from 'crypto'
import { existsSync, readFileSync, writeFileSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { parseEnv } from 'util'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const file = path.join(root, '.env.supabase')
const mode = process.argv[2]
const stop = (message) => {
  console.error(`\n${message}\n`)
  process.exit(1)
}
if (!['setup', 'start'].includes(mode)) stop('Use "setup" or "start".')

if (!existsSync(file)) {
  writeFileSync(
    file,
    `# KEM's Supabase project. Private: this file is never committed. Do not send it to anyone.
# Fill in the empty values, save, then run the same command again.

# Project Settings > API Keys (and Data API for the URL), e.g. https://abcdefgh.supabase.co
NEXT_PUBLIC_SUPABASE_URL=
# Publishable key (sb_publishable_...) or the older "anon" key
NEXT_PUBLIC_SUPABASE_ANON_KEY=
# Secret key (sb_secret_...) or the older "service_role" key
SUPABASE_SERVICE_ROLE_KEY=

# "Connect" button at the top > Transaction pooler. Replace [YOUR-PASSWORD] with the database password.
DATABASE_URI=

# Storage > S3 > Access keys > New access key
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_REGION=eu-west-1

# Made for this project. Use the same value on the live website.
PAYLOAD_SECRET=${randomBytes(32).toString('hex')}
`,
  )
  stop('Created the file .env.supabase in the project folder.\nOpen it, fill in the empty values, save it, then run this command again.')
}

const values = parseEnv(readFileSync(file, 'utf8'))
const needed = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'DATABASE_URI', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY', 'S3_REGION', 'PAYLOAD_SECRET']
const empty = needed.filter((k) => !values[k]?.trim())
if (empty.length) stop(`These values are still empty in .env.supabase:\n  ${empty.join('\n  ')}`)
if (/\[.*\]/.test(values.DATABASE_URI)) stop('DATABASE_URI still contains [YOUR-PASSWORD]. Replace it, brackets included, with the database password.')
try {
  new URL(values.DATABASE_URI)
  values.NEXT_PUBLIC_SUPABASE_URL = new URL(values.NEXT_PUBLIC_SUPABASE_URL).origin
} catch {
  stop('DATABASE_URI or NEXT_PUBLIC_SUPABASE_URL is not a valid address.\nIf the database password contains symbols such as @ # / ? %, choose a new one with letters and numbers only.')
}

// Every variable of the template is set here, so nothing is ever taken from the development keys in .env.local.
const template = parseEnv(readFileSync(path.join(root, '.env.example'), 'utf8'))
const blank = Object.fromEntries(Object.keys({ ...template, ...(existsSync(path.join(root, '.env.local')) ? parseEnv(readFileSync(path.join(root, '.env.local'), 'utf8')) : {}) }).map((k) => [k, '']))
const env = {
  ...process.env,
  ...blank,
  S3_BUCKET: 'media',
  SUPABASE_UPLOADS_BUCKET: 'uploads',
  S3_ENDPOINT: `${values.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/s3`,
  ...Object.fromEntries(Object.entries(values).filter(([, v]) => v)),
  NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
  // Production mode: tables change only through the committed migrations.
  NODE_ENV: 'production',
}

const bin = (pkg, rel) => path.join(root, 'node_modules', pkg, rel)
const run = (script, args) => {
  const r = spawnSync(process.execPath, [script, ...args], { cwd: root, env, stdio: 'inherit' })
  if (r.status !== 0) process.exit(r.status ?? 1)
}

if (mode === 'setup') run(bin('payload', 'bin.js'), ['run', 'scripts/supabase-setup.ts'])
else {
  console.log("\nThis runs on KEM's real database: everything you change in the admin is kept.\n")
  run(bin('next', 'dist/bin/next'), ['build'])
  console.log('\nWebsite: http://localhost:3000\nAdmin:   http://localhost:3000/admin\n')
  run(bin('next', 'dist/bin/next'), ['start'])
}
