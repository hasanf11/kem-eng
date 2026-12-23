/** Prepares KEM's Supabase project. Safe to run again: finished steps are kept as they are. Start it with "npm run supabase:setup". */
import { readFile } from 'fs/promises'
import path from 'path'
import { createInterface } from 'readline'
import { sql } from '@payloadcms/db-postgres'
import { createClient } from '@supabase/supabase-js'
import { createLocalReq, getPayload, type PayloadRequest } from 'payload'
import config from '../src/payload.config'
import { contentAr } from '../src/content/i18n/ar'
import { contentFr } from '../src/content/i18n/fr'
import { sampleFaqs, sampleInsights } from '../src/content/insights'
import { kemProjects } from '../src/content/kemProjects'
import { legalAr } from '../src/content/legal/ar'
import { legalEn } from '../src/content/legal/en'
import { legalFr } from '../src/content/legal/fr'
import { type LocalizedText, registerContentDictionary, tr } from '../src/content/types'
import { blocksToRichText } from '../src/lib/insights/blocksToRichText'
import type { ArticleBlock } from '../src/lib/insights/types'
import { legalPages } from '../src/lib/legal/types'
import { site } from '../src/lib/site'

registerContentDictionary('ar', contentAr)
registerContentDictionary('fr', contentFr)

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const uploads = process.env.SUPABASE_UPLOADS_BUCKET!
const mediaBucket = process.env.S3_BUCKET!
const MB = 1024 * 1024

let problems = 0
const ok = (text: string) => console.log(`  OK      ${text}`)
const fix = (text: string) => {
  problems++
  console.log(`  TO FIX  ${text}`)
}
const step = (text: string) => console.log(`\n${text}`)
const reason = (e: unknown) => (e instanceof Error ? [e.message, e.cause instanceof Error ? e.cause.message : ''].filter(Boolean).join(': ') : String(e))

/** Asks in the terminal; `hidden` keeps the typed text off the screen. */
function ask(question: string, hidden = false): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY })
    if (hidden) {
      const quiet = rl as unknown as { _writeToOutput: (s: string) => void }
      quiet._writeToOutput = (s) => {
        if (s.includes(question)) process.stdout.write(question)
      }
    }
    rl.question(question, (answer) => {
      rl.close()
      if (hidden) process.stdout.write('\n')
      resolve(answer.trim())
    })
  })
}

async function main() {
  step('1. Database')
  const payload = await getPayload({ config })
  const db = payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: Record<string, unknown>[] }> } }
  const { rows } = await db.drizzle.execute(sql`SELECT count(*)::int AS total, count(*) FILTER (WHERE NOT rowsecurity)::int AS open FROM pg_tables WHERE schemaname = 'public'`)
  ok(`${rows[0].total} tables ready`)
  if (rows[0].open) fix(`${rows[0].open} tables are not protected. Do not use the site yet.`)

  step('2. Privacy')
  let leaked = false
  for (const table of ['users', 'clients', 'requests', 'client_files']) {
    const res = await fetch(`${url}/rest/v1/${table}?select=*&limit=1`, { headers: { apikey: anon, Authorization: `Bearer ${anon}` } })
    if (res.ok) {
      leaked = true
      fix(`The table "${table}" can be reached with the public key.`)
    }
  }
  if (!leaked) ok('Client and staff tables cannot be read with the public key')

  step('3. File storage')
  const supabase = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data: buckets, error: listError } = await supabase.storage.listBuckets()
  if (listError) fix(`The storage could not be opened (${listError.message}). Check SUPABASE_SERVICE_ROLE_KEY.`)
  else {
    for (const [name, isPublic, limit] of [
      [mediaBucket, true, 200 * MB],
      [uploads, false, 500 * MB],
    ] as const) {
      const options = { public: isPublic, fileSizeLimit: limit }
      const exists = buckets.some((b) => b.name === name)
      const { error } = exists ? await supabase.storage.updateBucket(name, options) : await supabase.storage.createBucket(name, options)
      if (!error) ok(`Folder "${name}" (${isPublic ? 'public pictures' : 'private client files'}, up to ${limit / MB} MB per file)`)
      else if (/size/i.test(error.message)) fix(`Folder "${name}": in Supabase, open Storage > Settings, set the global file size limit to 500 MB, save, then run this again.`)
      else fix(`Folder "${name}": ${error.message}`)
    }
    // The admin sends pictures and documents from the browser straight to the storage.
    const allowed = await fetch(`${process.env.S3_ENDPOINT}/${mediaBucket}/check.webp`, {
      method: 'OPTIONS',
      headers: { Origin: 'https://kem-eng.com', 'Access-Control-Request-Method': 'PUT', 'Access-Control-Request-Headers': 'content-type,if-none-match' },
    })
    if (allowed.ok && allowed.headers.get('access-control-allow-origin')) ok('The admin can send files to the storage')
    else fix(`The storage refuses files sent from the browser (answer ${allowed.status}). Tell the developer before using uploads in the admin.`)
    // The same path a client's file takes: signed upload, then a check that only a signed link opens it.
    const probe = `setup/check-${Date.now()}.txt`
    const signed = await supabase.storage.from(uploads).createSignedUploadUrl(probe)
    const sent = signed.data ? await fetch(signed.data.signedUrl, { method: 'PUT', headers: { 'content-type': 'text/plain' }, body: 'check' }) : null
    if (sent?.ok) {
      const open = await fetch(`${url}/storage/v1/object/public/${uploads}/${probe}`)
      const link = await supabase.storage.from(uploads).createSignedUrl(probe, 60)
      const read = link.data ? await fetch(link.data.signedUrl) : null
      if (!open.ok && read?.ok) ok('A client file can be uploaded, and opens only with a private link')
      else fix(open.ok ? 'Client files are public. Do not use the site yet.' : 'An uploaded client file could not be opened again.')
      await supabase.storage.from(uploads).remove([probe])
    } else fix(`A test file could not be uploaded${signed.error ? ` (${signed.error.message})` : ''}.`)
  }

  step('4. Client sign-in')
  const auth = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: anon } })
  if (!auth.ok) fix('The sign-in settings could not be read. Check NEXT_PUBLIC_SUPABASE_ANON_KEY.')
  else {
    const settings = (await auth.json()) as { disable_signup?: boolean; external?: { email?: boolean } }
    if (settings.disable_signup) ok('Only people KEM invites can have an account')
    else fix('In Supabase, open Authentication > Sign In / Providers, turn off "Allow new users to sign up" and save.')
    if (settings.external?.email) ok('Sign-in by email is on')
    else fix('In Supabase, open Authentication > Sign In / Providers and turn on Email.')
  }

  step('5. Projects')
  let added = 0
  try {
    // A finished copy is never repeated: projects KEM removed later must not come back.
    const live = await payload.count({ collection: 'portfolio', where: { _status: { equals: 'published' } } })
    for (const p of live.totalDocs ? [] : kemProjects) {
      const found = await payload.count({ collection: 'portfolio', where: { slug: { equals: p.slug } } })
      if (found.totalDocs) continue
      const pictures: number[] = []
      for (const image of p.gallery) {
        const name = `${p.slug}-${path.basename(image.url)}`
        const stored = await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, depth: 0 })
        if (stored.docs[0]) pictures.push(stored.docs[0].id)
        else {
          const data = await readFile(path.join(process.cwd(), 'public', image.url))
          const doc = await payload.create({ collection: 'media', data: { alt: image.alt }, file: { data, mimetype: 'image/webp', name, size: data.length } })
          pictures.push(doc.id)
        }
      }
      const text = (v: LocalizedText, locale: 'en' | 'ar' | 'fr') => tr(v, locale)
      const doc = await payload.create({
        collection: 'portfolio',
        locale: 'en',
        data: {
          title: text(p.title, 'en'),
          slug: p.slug,
          featured: !!p.featured,
          sector: p.sector,
          region: p.region,
          stage: p.status,
          country: text(p.country, 'en'),
          city: text(p.city, 'en'),
          year: p.year,
          disciplines: p.disciplines,
          services: p.services.map((s) => ({ label: text(s, 'en') })),
          summary: text(p.summary, 'en'),
          cover: pictures[0],
          gallery: pictures,
          videoUrl: p.videoUrl,
          _status: 'draft',
        },
      })
      try {
        for (const locale of ['ar', 'fr'] as const) {
          await payload.update({
            collection: 'portfolio',
            id: doc.id,
            locale,
            data: {
              title: text(p.title, locale),
              country: text(p.country, locale),
              city: text(p.city, locale),
              services: (doc.services ?? []).map((row, i) => ({ id: row.id, label: text(p.services[i], locale) })),
              summary: text(p.summary, locale),
              _status: 'draft',
            },
          })
        }
      } catch (e) {
        // Without its translations the project would be skipped next time, so it starts over.
        await payload.delete({ collection: 'portfolio', id: doc.id })
        throw e
      }
      added++
      console.log(`  ...     ${text(p.title, 'en')}`)
    }
    // Published together at the end: the website never shows half a list.
    const drafts = await payload.find({ collection: 'portfolio', where: { and: [{ slug: { in: kemProjects.map((p) => p.slug) } }, { _status: { equals: 'draft' } }] }, limit: 200, depth: 0 })
    if (added) for (const d of drafts.docs) await payload.update({ collection: 'portfolio', id: d.id, data: { _status: 'published' } })
    ok(added ? `${added} projects copied into the admin with their pictures` : 'The projects are already in the admin')
  } catch (e) {
    fix(`The projects were not fully copied (${reason(e)}). Check the S3 keys, then run this again: it continues where it stopped.`)
  }

  step('6. Articles, questions and legal pages')
  const say = (value: string, locale: 'en' | 'ar' | 'fr') => tr({ en: value }, locale)
  /** Copies a whole list or nothing, and only while the admin has none, so later edits and deletions are kept. */
  const copyInto = async (collection: 'insights' | 'faqs' | 'legal-pages', name: string, done: string, copy: (req: PayloadRequest) => Promise<number>) => {
    const { totalDocs } = await payload.count({ collection })
    if (totalDocs) return ok(`${name}: ${totalDocs} already in the admin, left as they are`)
    const req = await createLocalReq({}, payload)
    const transaction = await payload.db.beginTransaction()
    if (!transaction) return fix(`${name}: the copy could not start. Run this again.`)
    req.transactionID = transaction
    try {
      const count = await copy(req)
      await payload.db.commitTransaction(transaction)
      ok(`${name}: ${count} ${done}`)
    } catch (e) {
      await payload.db.rollbackTransaction(transaction)
      fix(`${name}: nothing was copied (${reason(e)}). Run this again.`)
    }
  }

  await copyInto('insights', 'Articles', 'copied and published', async (req) => {
    for (const a of sampleInsights) {
      const blocks = a.body.kind === 'blocks' ? a.body.value : []
      const words = (locale: 'en' | 'ar' | 'fr') => ({
        title: say(a.title, locale),
        excerpt: say(a.excerpt, locale),
        body: blocksToRichText(blocks.map((b): ArticleBlock => (b.type === 'ul' ? { ...b, items: b.items.map((i) => say(i, locale)) } : { ...b, text: say(b.text, locale) }))),
      })
      const doc = await payload.create({
        collection: 'insights',
        locale: 'en',
        req,
        data: { ...words('en'), slug: a.slug, category: a.category, disciplines: a.disciplines, publishedAt: a.publishedAt, author: a.author, _status: 'published' },
      })
      for (const locale of ['ar', 'fr'] as const) await payload.update({ collection: 'insights', id: doc.id, locale, req, data: { ...words(locale), _status: 'published' } })
    }
    return sampleInsights.length
  })

  await copyInto('faqs', 'Questions', 'copied and published', async (req) => {
    for (const [i, f] of sampleFaqs.entries()) {
      const words = (locale: 'en' | 'ar' | 'fr') => ({ question: say(f.question, locale), answer: say(f.answer, locale) })
      const doc = await payload.create({ collection: 'faqs', locale: 'en', req, data: { ...words('en'), category: f.category, order: (i + 1) * 10, _status: 'published' } })
      for (const locale of ['ar', 'fr'] as const) await payload.update({ collection: 'faqs', id: doc.id, locale, req, data: { ...words(locale), _status: 'published' } })
    }
    return sampleFaqs.length
  })

  // Drafts: the website keeps the text marked for review until KEM approves and publishes each page.
  await copyInto('legal-pages', 'Legal pages', 'copied as drafts, to publish after KEM approves them', async (req) => {
    const email = (await payload.findGlobal({ slug: 'site-settings', depth: 0 })).email || site.email
    const fill = (value: string) => value.replaceAll('{email}', email)
    const texts = { en: legalEn, ar: legalAr, fr: legalFr }
    for (const page of legalPages) {
      const words = (locale: 'en' | 'ar' | 'fr') => {
        const { title, summary, blocks } = texts[locale][page]
        return { title, summary, body: blocksToRichText(blocks.map((b): ArticleBlock => (b.type === 'ul' ? { ...b, items: b.items.map(fill) } : { ...b, text: fill(b.text) }))) }
      }
      const doc = await payload.create({ collection: 'legal-pages', locale: 'en', req, data: { ...words('en'), page, _status: 'draft' } })
      for (const locale of ['ar', 'fr'] as const) await payload.update({ collection: 'legal-pages', id: doc.id, locale, req, data: { ...words(locale), _status: 'draft' } })
    }
    return legalPages.length
  })

  step('7. First administrator')
  const staff = await payload.count({ collection: 'users' })
  if (staff.totalDocs) ok(`${staff.totalDocs} staff ${staff.totalDocs === 1 ? 'account' : 'accounts'} already created`)
  else if (!process.stdin.isTTY) fix('No administrator yet. Run this command in a terminal to create one.')
  else {
    console.log('  This account opens the admin dashboard. The password is not shown while you type.')
    const name = await ask('  Name: ')
    const email = (await ask('  Email: ')).toLowerCase()
    const password = await ask('  Password (12 characters or more): ', true)
    const again = await ask('  Same password again: ', true)
    if (!/^\S+@\S+\.\S+$/.test(email)) fix('That email is not valid. Run this again.')
    else if (password.length < 12) fix('The password is too short. Run this again.')
    else if (password !== again) fix('The two passwords are different. Run this again.')
    else {
      await payload.create({ collection: 'users', data: { name, email, password, role: 'admin' } })
      ok(`Administrator ${email} created`)
    }
  }

  console.log(problems ? `\n${problems} to fix, see "TO FIX" above. Then run this command again.\n` : '\nEverything is ready.\n')
}

try {
  await main()
  process.exit(problems ? 1 : 0)
} catch (e) {
  console.error(`\nStopped: ${reason(e)}`)
  if (/password authentication|Tenant or user|ENOTFOUND|ETIMEDOUT|ECONNREFUSED|cannot connect/i.test(reason(e))) console.error('Check DATABASE_URI in .env.supabase: the address and the database password.')
  process.exit(1)
}
