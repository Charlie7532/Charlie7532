import { draftMode } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { getPayload } from 'payload'

import configPromise from '@payload-config'
import { resolveDefaultCvSlug } from '@/modules/cv-builder/interface/templates/resolveCvDocument'
import { getLocale } from '@/utilities/getLocale'

export const dynamic = 'force-dynamic'

type Args = {
  searchParams: Promise<{ template?: string }>
}

export default async function CvIndexPage({ searchParams }: Args) {
  const [{ isEnabled: draft }, locale, resolvedSearch] = await Promise.all([
    draftMode(),
    getLocale(),
    searchParams,
  ])
  const payload = await getPayload({ config: configPromise })

  const slug = await resolveDefaultCvSlug({ payload, draft, locale })
  if (!slug) notFound()

  const query = resolvedSearch.template
    ? `?template=${encodeURIComponent(resolvedSearch.template)}`
    : ''

  redirect(`/cv/${encodeURIComponent(slug)}${query}`)
}
