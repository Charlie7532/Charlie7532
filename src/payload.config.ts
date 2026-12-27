// storage-adapter-import-placeholder
import { vercelPostgresAdapter } from '@payloadcms/db-vercel-postgres'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'

import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Clients } from './collections/Clients'
import { CVs } from './collections/CVs'
import { Institutes } from './collections/Institutes'
import { JobApplications } from './collections/JobApplications'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Projects } from './collections/Projects'
import { TechCategories } from './collections/TechCategories'
import { Technologies } from './collections/Technologies'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import { CvProfile } from './globals/CvProfile'
import { Footer } from './globals/Footer'
import { Header } from './globals/Header'
import { SiteSettings } from './globals/SiteSettings'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'
import brevoAdapter from './utilities/brevoAdapter'
import { UserAvatar } from './collections/Users/avatar'
import { dashboard } from './widgets'
import { sharpTransformer } from '@payloadcms/transformer-sharp'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const shouldPushSchema = process.env.PAYLOAD_DB_PUSH === 'true'
const isSchemaOperation = shouldPushSchema || process.env.PAYLOAD_MIGRATING === 'true'
const dbConnectionString = isSchemaOperation
  ? process.env.DATABASE_URL_UNPOOLED ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.DATABASE_URL ||
    ''
  : process.env.DATABASE_URL || process.env.POSTGRES_URL || ''

export default buildConfig({
  admin: {
    dashboard,
    avatar: { Component: '@/components/Admin/PayloadAdminAvatar', },
    components: {
      Nav: '@/components/Admin/SidebarTabs/CustomSidebarNav#CustomSidebarNav',
      providers: ['@/components/Admin/AdminHeroUIProvider'],
      // beforeLogin: ['@/components/BeforeLogin',],
      // beforeDashboard: ['@/components/BeforeDashboard',],
      logout: { Button: '@/components/Admin/EmptyLogoutButton', },
      graphics: {
        Logo: '@/components/Logo/AppLogoExpanded',
        Icon: '@/components/Logo/AppLogoCompact ',
      },
    },
    meta: {
      titleSuffix: '- Main 12 Admin Panel',
      icons: [{ rel: 'icon', url: '/admin-favicon.ico' }],
    },
    importMap: { baseDir: path.resolve(dirname), },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  email: brevoAdapter(),
  editor: defaultLexical,
  localization: {
    locales: ['en', 'es'],
    defaultLocale: 'en',
    fallback: true,
  },
  db: vercelPostgresAdapter({
    push: shouldPushSchema,
    pool: {
      connectionString: dbConnectionString,
      max: Number(process.env.PG_POOL_MAX ?? (process.env.NODE_ENV === 'production' ? 10 : 5)),
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 15_000,
    },
  }),
  collections: [CVs, JobApplications, Pages, Posts, Projects, Media, Categories, Clients, Institutes, TechCategories, Technologies, Testimonials, Users, UserAvatar],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [Header, Footer, SiteSettings, CvProfile],
  plugins,
  storage: [
    vercelBlobStorage({
      collections: {
        media: {
          prefix: process.env.PROJECT_ID ? `${process.env.PROJECT_ID}/media` : 'media',
        },
        'user-avatar': {
          prefix: process.env.PROJECT_ID ? `${process.env.PROJECT_ID}/avatars` : 'avatars',
        },
      },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
  secret: process.env.PAYLOAD_SECRET,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts'), },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${process.env.CRON_SECRET}`
      },
    },
    tasks: [],
  },
  upload: { transformers: [sharpTransformer({ collections: { media: { variants: [
        {
            name: 'thumbnail',
            width: 300,
        },
        {
            name: 'square',
            width: 500,
            height: 500,
        },
        {
            name: 'small',
            width: 600,
        },
        {
            name: 'medium',
            width: 900,
        },
        {
            name: 'large',
            width: 1400,
        },
        {
            name: 'xlarge',
            width: 1920,
        },
        {
            name: 'og',
            width: 1200,
            height: 630,
            crop: 'center',
        },
    ], focalPoint: true }, ['user-avatar']: { variants: [
        {
            name: 'thumbnail',
            width: 100,
            height: 100,
        },
        {
            name: 'small',
            width: 200,
            height: 200,
        },
        {
            name: 'medium',
            width: 400,
            height: 400,
        },
    ], focalPoint: true } } })] },
})