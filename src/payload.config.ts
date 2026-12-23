import path from 'path'
import { fileURLToPath } from 'url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import { ar } from '@payloadcms/translations/languages/ar'
import { en } from '@payloadcms/translations/languages/en'
import { fr } from '@payloadcms/translations/languages/fr'
import sharp from 'sharp'
import { migrations } from './migrations'
import { s3Storage } from '@payloadcms/storage-s3'
import { ClientFiles } from './payload/collections/ClientFiles'
import { ClientProjects } from './payload/collections/ClientProjects'
import { Clients } from './payload/collections/Clients'
import { Media } from './payload/collections/Media'
import { Portfolio } from './payload/collections/Portfolio'
import { Requests } from './payload/collections/Requests'
import { Submittals } from './payload/collections/Submittals'
import { Users } from './payload/collections/Users'
import { AcademyReels } from './payload/collections/AcademyReels'
import { LegalPages } from './payload/collections/LegalPages'
import { Faqs } from './payload/collections/Faqs'
import { Insights } from './payload/collections/Insights'
import { AssistantUsage } from './payload/collections/AssistantUsage'
import { AssistantSettings } from './payload/globals/AssistantSettings'
import { CalculatorRates } from './payload/globals/CalculatorRates'
import { SiteSettings } from './payload/globals/SiteSettings'
import { localizeCollection, localizeGlobal } from './payload/localize'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Supabase accepts plain connections too: always encrypt, unless the address sets its own SSL options.
const hostedDatabase = /\.supabase\.(co|com)[:/]/.test(process.env.DATABASE_URI || '') && !/[?&]ssl/.test(process.env.DATABASE_URI || '')

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || '',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · KEM Admin', icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/icon.svg' }] },
    // Built-in avatar: no request to Gravatar.
    avatar: 'default',
    dateFormat: 'd MMM yyyy, HH:mm',
    // The dashboard is KEM's own (see Dashboard); Payload's cards would only repeat the menu.
    dashboard: { widgets: [], defaultLayout: [] },
    components: {
      beforeNavLinks: ['/payload/admin/NavTop#NavTop'],
      beforeDashboard: ['/payload/admin/Dashboard#Dashboard'],
      actions: ['/payload/admin/AdminPrefs#AdminPrefs'],
      graphics: { Logo: '/payload/admin/Brand#AdminLogo', Icon: '/payload/admin/Brand#AdminIcon' },
    },
    importMap: { baseDir: path.resolve(dirname) },
  },
  // Interface language of the admin (each person picks it in the top bar); content languages are set under `localization`.
  i18n: {
    supportedLanguages: { en, ar, fr },
    fallbackLanguage: 'en',
    translations: {
      en: { general: { locale: 'Content language', createNew: 'Add new', payloadSettings: 'My preferences', noLabel: '—' } },
      ar: { general: { locale: 'لغة المحتوى', createNew: 'إضافة جديد', payloadSettings: 'تفضيلاتي', noLabel: '—' } },
      fr: { general: { locale: 'Langue du contenu', createNew: 'Ajouter', payloadSettings: 'Mes préférences', noLabel: '—' } },
    },
  },
  collections: [Requests, Clients, ClientProjects, Submittals, ClientFiles, Portfolio, Insights, Faqs, LegalPages, AcademyReels, Media, Users, AssistantUsage].map(localizeCollection),
  globals: [SiteSettings, CalculatorRates, AssistantSettings].map(localizeGlobal),
  editor: lexicalEditor(),
  localization: {
    locales: [
      { label: 'English', code: 'en' },
      { label: 'العربية', code: 'ar', rtl: true },
      { label: 'Français', code: 'fr' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI || '', ...(hostedDatabase && { ssl: { rejectUnauthorized: false } }) },
    // Development pushes schema changes directly; production applies the committed migrations on start.
    prodMigrations: migrations,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: [
    // Client documents live in the private uploads bucket; the portal hands out short-lived links.
    s3Storage({
      enabled: Boolean(process.env.S3_BUCKET),
      // Same database columns with and without storage, so the migrations fit every environment.
      alwaysInsertFields: true,
      bucket: process.env.SUPABASE_UPLOADS_BUCKET || 'uploads',
      clientUploads: true,
      collections: { 'client-files': { prefix: 'portal', signedDownloads: { shouldUseSignedURL: () => true } } },
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION || 'auto',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
    // Media files live in a public Supabase Storage bucket (S3 protocol) so they survive deployments.
    s3Storage({
      enabled: Boolean(process.env.S3_BUCKET),
      alwaysInsertFields: true,
      bucket: process.env.S3_BUCKET || '',
      clientUploads: true,
      collections: {
        media: {
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) =>
            `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${process.env.S3_BUCKET}/${prefix ? `${prefix}/` : ''}${encodeURIComponent(filename)}`,
        },
      },
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION || 'auto',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})
