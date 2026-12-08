import { PreviewSearchParams } from '@/app/(frontend)/next/preview/route'
import { isValidLocale } from '@/providers/Locale/shared'
import { getServerSideURL } from '@/utilities/getURL'
import { PayloadRequest, CollectionSlug, Locale } from 'payload'

const collectionPrefixMap: Partial<Record<CollectionSlug, string>> = {
  posts: '/posts',
  pages: '',
  projects: '/projects',
  cvs: '/cv/doc',
  'job-applications': '/apply/doc',
}

type Props = {
  collection: keyof typeof collectionPrefixMap
  slug: string
  locale?: string | Locale | null
  req: PayloadRequest
}

export const generatePreviewPath = ({ collection, slug, locale, req }: Props) => {
  if (slug === undefined || slug === null) {
    return null
  }

  const encodedSlug = encodeURIComponent(slug)
  const rawLocale =
    typeof locale === 'string'
      ? locale
      : locale && typeof locale === 'object' && 'code' in locale
        ? locale.code
        : req?.locale

  const params: PreviewSearchParams = {
    path: `${collectionPrefixMap[collection]}/${encodedSlug}`,
    previewSecret: process.env.PREVIEW_SECRET || '',
    ...(isValidLocale(rawLocale) ? { locale: rawLocale } : {}),
  }

  const encodedParams = new URLSearchParams(params)
  const baseUrl = getServerSideURL()

  return `${baseUrl}/next/preview?${encodedParams.toString()}`
}