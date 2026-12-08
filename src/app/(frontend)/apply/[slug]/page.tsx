import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

import configPromise from '@payload-config'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { CvDocumentView } from '@/modules/cv-builder/interface/templates/CvDocumentView'
import { resolveJobApplicationBySlug } from '@/modules/cv-builder/interface/templates/resolveCvDocument'
import { getServerSideURL } from '@/utilities/getURL'

type Args = {
  params: Promise<{ slug?: string }>
  searchParams: Promise<{ template?: string; view?: string }>
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = '' } = await params
  return {
    title: `Tailored CV ${slug}`,
    robots: { index: false, follow: false },
  }
}

export default async function JobApplicationPublicPage({ params, searchParams }: Args) {
  const [{ isEnabled: draft }, { slug = '' }, resolvedSearch] = await Promise.all([
    draftMode(),
    params,
    searchParams,
  ])

  const payload = await getPayload({ config: configPromise })
  const resolved = await resolveJobApplicationBySlug({
    payload,
    slug,
    draft,
    templateParam: resolvedSearch.template,
  })

  if (!resolved) return notFound()

  const publicUrl = `${getServerSideURL()}/apply/${encodeURIComponent(resolved.canonicalSlug)}`
  const initialView = resolvedSearch.view === 'cover-letter' ? 'cover-letter' : 'cv'

  return (
    <>
      {draft && <LivePreviewListener />}
      <CvDocumentView
        data={resolved.renderData}
        initialTemplate={resolved.initialTemplate}
        initialView={initialView}
        publicUrl={publicUrl}
        mode="web"
      />
    </>
  )
}
