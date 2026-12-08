import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

import configPromise from '@payload-config'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { CvDocumentView } from '@/modules/cv-builder/interface/templates/CvDocumentView'
import { formatDocumentFilename } from '@/modules/cv-builder/interface/templates/cvDataMapper'
import { resolveCvBySlug } from '@/modules/cv-builder/interface/templates/resolveCvDocument'
import { getLocale } from '@/utilities/getLocale'
import { getServerSideURL } from '@/utilities/getURL'

type Args = {
  params: Promise<{ slug?: string }>
  searchParams: Promise<{ template?: string }>
}

export async function generateMetadata({ params, searchParams }: Args): Promise<Metadata> {
  const [{ isEnabled: draft }, locale, { slug = '' }, resolvedSearch] = await Promise.all([
    draftMode(),
    getLocale(),
    params,
    searchParams,
  ])
  const payload = await getPayload({ config: configPromise })
  const resolved = await resolveCvBySlug({
    payload,
    slug,
    draft,
    locale,
    templateParam: resolvedSearch.template,
  })
  const title = resolved
    ? formatDocumentFilename({
        kind: 'cv',
        fullName: resolved.renderData.fullName,
        codeSlug: resolved.canonicalSlug,
      })
    : `CV [${slug}]`
  return {
    title,
    robots: { index: false, follow: false },
  }
}

export default async function CvDocOnlyPage({ params, searchParams }: Args) {
  const [{ isEnabled: draft }, locale, { slug = '' }, resolvedSearch] = await Promise.all([
    draftMode(),
    getLocale(),
    params,
    searchParams,
  ])

  const payload = await getPayload({ config: configPromise })
  const resolved = await resolveCvBySlug({
    payload,
    slug,
    draft,
    locale,
    templateParam: resolvedSearch.template,
  })

  if (!resolved) return notFound()

  const publicUrl = `${getServerSideURL()}/cv/${encodeURIComponent(resolved.canonicalSlug)}`

  return (
    <>
      {draft && <LivePreviewListener />}
      <CvDocumentView
        data={resolved.renderData}
        initialTemplate={resolved.initialTemplate}
        publicUrl={publicUrl}
        mode="doc"
      />
    </>
  )
}
