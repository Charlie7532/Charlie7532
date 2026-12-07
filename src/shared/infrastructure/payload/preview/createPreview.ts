import { generatePreviewPath } from './generatePreviewPath'
import type { GeneratePreviewURL, LivePreviewConfig } from 'payload'

type PreviewCollection = Parameters<typeof generatePreviewPath>[0]['collection']

export function createLivePreview(collection: PreviewCollection): LivePreviewConfig {
  return {
    url: ({ data, locale, req }) =>
      generatePreviewPath({
        slug: typeof data?.slug === 'string' ? data.slug : '',
        collection,
        locale,
        req,
      }),
  }
}

export function createPreviewURL(collection: PreviewCollection): GeneratePreviewURL {
  return (data: any, { locale, req }) =>
    generatePreviewPath({
      slug: typeof data?.slug === 'string' ? data.slug : '',
      collection,
      locale,
      req,
    })
}