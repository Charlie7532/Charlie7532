'use client'

import React, { useLayoutEffect, useMemo, useRef, useState } from 'react'

import type { CvRenderData } from './cvDataMapper'

// US Letter at 96 DPI: 816px x 1056px, 40px top/bottom padding + 24px page number -> 952px body
const MAX_ATS_PAGE_CONTENT_PX = 952

const ATS_LABELS = {
  en: {
    summary: 'PROFESSIONAL SUMMARY',
    experience: 'EXPERIENCE',
    projects: 'PROJECTS',
    education: 'EDUCATION',
    skills: 'SKILLS',
    languages: 'LANGUAGES',
  },
  es: {
    summary: 'PERFIL PROFESIONAL',
    experience: 'EXPERIENCIA LABORAL',
    projects: 'PROYECTOS',
    education: 'EDUCACIÓN',
    skills: 'HABILIDADES',
    languages: 'IDIOMAS',
  },
} as const

function cleanUrl(url?: string): string {
  if (!url) return ''
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '')
}

function resolveFullUrl(url?: string, baseWebsite?: string): string {
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) return url
  if (url.startsWith('/') && baseWebsite) {
    return `${baseWebsite.replace(/\/$/, '')}${url}`
  }
  return url
}

interface AtsBlock {
  key: string
  keepWithNext?: boolean
  sectionStart?: string
  sectionGroup?: string
  node: React.ReactNode
}

/**
 * P00 — 100% Pure ATS Single-Column Resume Template.
 * Zero tables, zero sidebars, zero icons/SVGs/bars/photos/QR codes.
 * Strictly linear top-to-bottom reading order for maximum ATS parser compatibility
 * (Workday, Greenhouse, Lever, Taleo, iCIMS).
 */
export function P00PureAtsTemplate({
  data,
  onPageCountChange,
}: {
  data: CvRenderData
  onPageCountChange?: (count: number) => void
}) {
  const t = ATS_LABELS[data.language === 'es' ? 'es' : 'en']

  const blocks = useMemo<AtsBlock[]>(() => {
    const items: AtsBlock[] = []

    // Contact line (plain text, pipe-separated, zero icons)
    const contactParts = [
      data.location,
      data.phone,
      data.email,
      data.website ? cleanUrl(data.website) : '',
      data.linkedinUrl ? cleanUrl(data.linkedinUrl) : '',
      data.githubUrl ? cleanUrl(data.githubUrl) : '',
    ].filter(Boolean)

    const cvCode = `P00-${data.versionCode}`

    items.push({
      key: 'header',
      node: (
        <div className="pb-3 mb-3 border-b border-neutral-900">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="text-[21px] font-bold tracking-wide text-black uppercase leading-tight">
              {data.fullName}
            </h1>
            <span className="text-[10.5px] font-semibold tracking-[0.12em] text-neutral-500 uppercase shrink-0">
              {cvCode}
            </span>
          </div>
          {data.headline && (
            <p className="text-[12.5px] font-medium text-neutral-800 mt-0.5">{data.headline}</p>
          )}
          {contactParts.length > 0 && (
            <p className="text-[11px] text-neutral-800 mt-1 leading-snug">
              {contactParts.join('  |  ')}
            </p>
          )}
        </div>
      ),
    })

    // Summary
    if (data.summary) {
      items.push({
        key: 'summary',
        node: (
          <div className="pb-3">
            <h2 className="text-[11px] font-bold tracking-[0.12em] text-black uppercase border-b border-neutral-400 pb-0.5 mb-1.5">
              {t.summary}
            </h2>
            <p className="text-[11.5px] leading-[1.42] text-neutral-900">{data.summary}</p>
          </div>
        ),
      })
    }

    // Experience
    if (data.experiences.length > 0) {
      items.push({
        key: 'exp-heading',
        keepWithNext: true,
        node: (
          <h2 className="text-[11px] font-bold tracking-[0.12em] text-black uppercase border-b border-neutral-400 pb-0.5 mb-2">
            {t.experience}
          </h2>
        ),
      })

      data.experiences.forEach((exp, idx) => {
        items.push({
          key: `exp-${idx}`,
          node: (
            <div className="pb-2.5">
              <div className="flex items-baseline justify-between gap-4">
                <div className="text-[12.5px] font-bold text-black">{exp.title}</div>
                {exp.period && (
                  <div className="text-[11px] font-medium text-neutral-800 shrink-0">
                    {exp.period}
                  </div>
                )}
              </div>
              <div className="text-[11.5px] italic text-neutral-800 mb-1">
                {exp.company}
                {exp.location ? ` — ${exp.location}` : ''}
              </div>
              {exp.summary && (
                <p className="text-[11.5px] leading-[1.4] text-neutral-900 mb-1">{exp.summary}</p>
              )}
              {exp.highlights.length > 0 && (
                <ul className="list-disc pl-5 space-y-0.5 text-[11.5px] leading-[1.4] text-neutral-900">
                  {exp.highlights.map((h, hIdx) => (
                    <li key={hIdx}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          ),
        })
      })
    }

    // Projects
    if (data.projects.length > 0) {
      items.push({
        key: 'proj-heading',
        keepWithNext: true,
        sectionStart: 'projects',
        sectionGroup: 'projects',
        node: (
          <h2 className="text-[11.5px] font-bold tracking-[0.12em] text-black uppercase border-b border-neutral-400 pb-0.5 mb-2.5 mt-1">
            {t.projects}
          </h2>
        ),
      })

      data.projects.forEach((proj, idx) => {
        const fullUrl = resolveFullUrl(proj.url, data.website)
        items.push({
          key: `proj-${idx}`,
          sectionGroup: 'projects',
          node: (
            <div className="pb-3">
              <div className="flex items-baseline justify-between gap-4">
                <div className="text-[12.5px] font-bold text-black">
                  {proj.name}
                  {proj.role ? (
                    <span className="font-normal text-neutral-800"> — {proj.role}</span>
                  ) : null}
                </div>
                {fullUrl && (
                  <a
                    href={fullUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-neutral-800 underline shrink-0"
                  >
                    {cleanUrl(fullUrl)}
                  </a>
                )}
              </div>
              {proj.summary && (
                <p className="text-[12px] leading-[1.45] text-neutral-900 mt-0.5">{proj.summary}</p>
              )}
              {proj.highlights.length > 0 && (
                <ul className="list-disc pl-5 mt-1 space-y-1 text-[12px] leading-[1.45] text-neutral-900">
                  {proj.highlights.map((h, hIdx) => (
                    <li key={hIdx}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          ),
        })
      })
    }

    // Skills (pure plain-text inline lists — best ATS parseability)
    if (data.skillGroups.length > 0) {
      items.push({
        key: 'skills',
        node: (
          <div className="pb-4 pt-1">
            <h2 className="text-[11.5px] font-bold tracking-[0.12em] text-black uppercase border-b border-neutral-400 pb-0.5 mb-2">
              {t.skills}
            </h2>
            <div className="space-y-1 text-[12px] leading-[1.45] text-neutral-900">
              {data.skillGroups.map((group, idx) => (
                <div key={idx}>
                  <span className="font-bold text-black">{group.category}: </span>
                  <span>{group.skills.map((s) => s.name).join(', ')}</span>
                </div>
              ))}
            </div>
          </div>
        ),
      })
    }

    // Education
    if (data.education.length > 0) {
      items.push({
        key: 'edu-heading',
        keepWithNext: true,
        sectionStart: 'education',
        sectionGroup: 'education',
        node: (
          <h2 className="text-[11.5px] font-bold tracking-[0.12em] text-black uppercase border-b border-neutral-400 pb-0.5 mb-2.5 mt-1">
            {t.education}
          </h2>
        ),
      })

      data.education.forEach((edu, idx) => {
        items.push({
          key: `edu-${idx}`,
          sectionGroup: 'education',
          node: (
            <div className="pb-3">
              <div className="flex items-baseline justify-between gap-4">
                <div className="text-[12.5px] font-bold text-black">{edu.credential}</div>
                {edu.period && (
                  <div className="text-[11.5px] font-medium text-neutral-800 shrink-0">
                    {edu.period}
                  </div>
                )}
              </div>
              <div className="text-[12px] text-neutral-800">
                {edu.institution}
                {edu.location ? `, ${edu.location}` : ''}
              </div>
              {edu.details && (
                <p className="text-[11.5px] leading-[1.4] text-neutral-800 mt-1 whitespace-pre-line">
                  {edu.details}
                </p>
              )}
            </div>
          ),
        })
      })
    }

    // Languages (single clean plain-text line)
    if (data.languages.length > 0) {
      items.push({
        key: 'languages',
        node: (
          <div className="pb-2 pt-1">
            <h2 className="text-[11.5px] font-bold tracking-[0.12em] text-black uppercase border-b border-neutral-400 pb-0.5 mb-2">
              {t.languages}
            </h2>
            <p className="text-[12px] text-neutral-900">
              {data.languages.map((l) => `${l.language} (${l.proficiencyLabel})`).join('  •  ')}
            </p>
          </div>
        ),
      })
    }

    return items
  }, [data, t])

  const measureRef = useRef<HTMLDivElement | null>(null)
  const [pageBuckets, setPageBuckets] = useState<number[][]>(() => [blocks.map((_, i) => i)])

  useLayoutEffect(() => {
    const container = measureRef.current
    if (!container) return

    const heights = Array.from(container.children).map((el) =>
      Math.ceil((el as HTMLElement).getBoundingClientRect().height),
    )

    const pages: number[][] = []
    let currentPage: number[] = []
    let currentHeight = 0

    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i]!
      const h = heights[i] ?? 0
      const nextH = block.keepWithNext && i + 1 < blocks.length ? (heights[i + 1] ?? 0) : 0
      let requiredHeight = h + nextH

      // Section cohesion: if a whole section fits on one page, don't split a small sliver onto the current page
      if (block.sectionStart && currentPage.length > 0) {
        let sectionHeight = 0
        for (let j = i; j < blocks.length && blocks[j]?.sectionGroup === block.sectionStart; j++) {
          sectionHeight += heights[j] ?? 0
        }
        if (sectionHeight <= MAX_ATS_PAGE_CONTENT_PX) {
          requiredHeight = sectionHeight
        }
      }

      if (currentPage.length > 0 && currentHeight + requiredHeight > MAX_ATS_PAGE_CONTENT_PX) {
        pages.push(currentPage)
        currentPage = [i]
        currentHeight = h
      } else {
        currentPage.push(i)
        currentHeight += h
      }
    }

    if (currentPage.length > 0) {
      pages.push(currentPage)
    }

    setPageBuckets(pages)
    onPageCountChange?.(pages.length)
  }, [blocks, onPageCountChange])

  return (
    <div
      data-cv-template="P00"
      className="cv-print-sheet flex flex-col items-center gap-6 print:gap-0 font-sans"
    >
      {/* Offscreen exact-width measurement container (Letter content width: 816 - 96 = 720px) */}
      <div
        ref={measureRef}
        aria-hidden="true"
        className="print:hidden pointer-events-none fixed -left-[9999px] top-0 w-[720px] opacity-0"
      >
        {blocks.map((block) => (
          <div key={block.key}>{block.node}</div>
        ))}
      </div>

      {/* Rendered Letter Pages */}
      {pageBuckets.map((indices, pageIdx) => (
        <div
          key={pageIdx}
          className="cv-page bg-white text-black shadow-2xl ring-1 ring-black/10 print:ring-0 print:shadow-none w-[816px] max-w-full min-h-[1056px] px-12 py-10 flex flex-col justify-between"
        >
          <div>
            {indices.map((blockIdx) => {
              const block = blocks[blockIdx]
              return block ? <React.Fragment key={block.key}>{block.node}</React.Fragment> : null
            })}
          </div>

          {pageBuckets.length > 1 && (
            <div className="pt-3 text-right text-[11px] text-neutral-500">
              {pageIdx + 1}/{pageBuckets.length}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
