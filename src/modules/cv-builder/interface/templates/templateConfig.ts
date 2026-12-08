export const CV_TEMPLATE_LIST = [
  {
    id: 'P00',
    label: 'P00 — Pure ATS (100% Single-Column)',
    shortSubtitle: 'Pure ATS',
  },
  {
    id: 'P01',
    label: 'P01 — Classic Timeline (Clean)',
    shortSubtitle: 'Classic Timeline',
  },
  {
    id: 'P02',
    label: 'P02 — Executive Timeline (Photo + QR)',
    shortSubtitle: 'Photo + QR',
  },
  {
    id: 'P03',
    label: 'P03 — Modern Compact (1-Page Two-Column + QR)',
    shortSubtitle: '1-Page Compact',
  },
] as const

export type CvTemplateId = (typeof CV_TEMPLATE_LIST)[number]['id']

export const CV_TEMPLATE_IDS = CV_TEMPLATE_LIST.map((t) => t.id) as readonly CvTemplateId[]

export const CV_TEMPLATE_SELECT_OPTIONS = CV_TEMPLATE_LIST.map((t) => ({
  label: t.label,
  value: t.id,
}))

export function normalizeTemplateId(value: unknown): CvTemplateId {
  if (typeof value === 'string') {
    const upper = value.toUpperCase()
    if ((CV_TEMPLATE_IDS as readonly string[]).includes(upper)) {
      return upper as CvTemplateId
    }
  }
  return 'P01'
}

export const CV_CODE_SLUG_PATTERN = /^(P\d{2})-([A-Za-z0-9_-]+)$/i
