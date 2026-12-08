import type { Payload } from 'payload'

import { PayloadMasterCvRepository } from '../../infrastructure/payload/PayloadMasterCvRepository'
import {
  jobApplicationToRenderData,
  masterCvToRenderData,
  normalizeTemplateId,
  type CvRenderData,
  type CvTemplateId,
} from './cvDataMapper'
import { CV_CODE_SLUG_PATTERN } from './templateConfig'

export function parseCvCodeSlug(rawSlug: string): {
  template?: CvTemplateId
  versionCode?: string
} {
  const match = rawSlug.trim().match(CV_CODE_SLUG_PATTERN)
  if (!match?.[1] || !match?.[2]) return {}
  return {
    template: normalizeTemplateId(match[1].toUpperCase()),
    versionCode: match[2],
  }
}

export async function resolveCvBySlug(params: {
  payload: Payload
  slug: string
  draft: boolean
  locale?: 'en' | 'es'
  templateParam?: string
}): Promise<{ renderData: CvRenderData; initialTemplate: CvTemplateId; canonicalSlug: string } | null> {
  const { payload, slug, draft, locale = 'en', templateParam } = params
  const parsed = parseCvCodeSlug(slug)

  // 1. Exact slug match
  let found = await payload.find({
    collection: 'cvs',
    draft,
    limit: 1,
    locale,
    fallbackLocale: 'en',
    overrideAccess: draft,
    depth: 0,
    where: {
      slug: { equals: slug },
    },
  })

  // 2. Fallback: match by versionCode so P01-072401, P02-072401, P03-072401 all resolve the same CV
  if (!found.docs[0] && parsed.versionCode) {
    found = await payload.find({
      collection: 'cvs',
      draft,
      limit: 1,
      locale,
      fallbackLocale: 'en',
      overrideAccess: draft,
      depth: 0,
      where: {
        versionCode: { equals: parsed.versionCode },
      },
    })
  }

  const rawDoc = found.docs?.[0] as Record<string, any> | undefined
  if (!rawDoc) return null

  const repo = new PayloadMasterCvRepository(payload)
  const masterCv = await repo.findById(rawDoc.id, { draft, locale })
  if (!masterCv) return null

  const renderData = masterCvToRenderData(masterCv, {
    template: rawDoc.template,
    versionCode: rawDoc.versionCode,
  })

  const initialTemplate = templateParam
    ? normalizeTemplateId(templateParam.toUpperCase())
    : parsed.template || renderData.template

  return {
    renderData,
    initialTemplate,
    canonicalSlug: `${initialTemplate}-${renderData.versionCode}`,
  }
}

export async function resolveJobApplicationBySlug(params: {
  payload: Payload
  slug: string
  draft: boolean
  locale?: 'en' | 'es'
  templateParam?: string
}): Promise<{ renderData: CvRenderData; initialTemplate: CvTemplateId; canonicalSlug: string } | null> {
  const { payload, slug, draft, locale = 'en', templateParam } = params
  const parsed = parseCvCodeSlug(slug)

  let found = await payload.find({
    collection: 'job-applications',
    draft,
    limit: 1,
    overrideAccess: draft,
    depth: 1,
    where: {
      slug: { equals: slug },
    },
  })

  if (!found.docs[0] && parsed.versionCode) {
    found = await payload.find({
      collection: 'job-applications',
      draft,
      limit: 1,
      overrideAccess: draft,
      depth: 1,
      where: {
        versionCode: { equals: parsed.versionCode },
      },
    })
  }

  const rawDoc = found.docs?.[0] as Record<string, any> | undefined
  if (!rawDoc) return null

  const repo = new PayloadMasterCvRepository(payload)
  const parentCvId =
    rawDoc.parentCv && typeof rawDoc.parentCv === 'object' ? rawDoc.parentCv.id : rawDoc.parentCv
  const fallbackMasterCv = parentCvId
    ? await repo.findById(parentCvId, { draft, locale })
    : await repo.findDefault({ locale })

  const renderData = jobApplicationToRenderData(rawDoc, fallbackMasterCv)

  const initialTemplate = templateParam
    ? normalizeTemplateId(templateParam.toUpperCase())
    : parsed.template || renderData.template

  return {
    renderData,
    initialTemplate,
    canonicalSlug: `${initialTemplate}-${renderData.versionCode}`,
  }
}
