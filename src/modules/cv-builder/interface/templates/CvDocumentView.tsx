'use client'

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Download, Globe, Home, Linkedin, Mail, Phone } from 'lucide-react'

import { formatDocumentFilename, type CvRenderData, type CvTemplateId } from './cvDataMapper'
import { CoverLetterDocument } from './CoverLetterDocument'
import { P00PureAtsTemplate } from './P00PureAts'
import { CV_TEMPLATE_LIST } from './templateConfig'

interface CvDocumentViewProps {
  data: CvRenderData
  initialTemplate?: CvTemplateId
  initialView?: 'cv' | 'cover-letter'
  publicUrl: string
  mode?: 'web' | 'doc'
}

const TEMPLATES = CV_TEMPLATE_LIST.map((t) => ({
  id: t.id,
  label: t.id,
  subtitle: t.shortSubtitle,
}))

const CV_LABELS = {
  en: {
    phone: 'Phone',
    email: 'E-mail',
    address: 'Address',
    portfolio: 'Portfolio',
    summary: 'Professional Summary',
    summaryShort: 'Summary',
    workHistory: 'Work History',
    experience: 'Professional Experience',
    projects: 'Selected Projects',
    keyProjects: 'Key Projects',
    education: 'Education',
    languages: 'Languages',
    skills: 'Skills & Technologies',
    skillsShort: 'Skills',
    readMoreLinkedIn: 'Read more on LinkedIn',
  },
  es: {
    phone: 'Teléfono',
    email: 'Correo',
    address: 'Ubicación',
    portfolio: 'Portafolio',
    summary: 'Perfil Profesional',
    summaryShort: 'Perfil',
    workHistory: 'Experiencia Laboral',
    experience: 'Experiencia Profesional',
    projects: 'Proyectos Destacados',
    keyProjects: 'Proyectos Clave',
    education: 'Educación',
    languages: 'Idiomas',
    skills: 'Habilidades y Tecnologías',
    skillsShort: 'Habilidades',
    readMoreLinkedIn: 'Ver más en LinkedIn',
  },
} as const

// US Letter at 96 DPI: 8.5in x 11in = 816px x 1056px
// Padding 48px top + 48px bottom + 36px footer = 132px -> 924px printable body height per page
const MAX_PAGE_CONTENT_PX = 910

function resolveFullUrl(url?: string, baseWebsite?: string): string {
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) return url
  if (url.startsWith('/') && baseWebsite) {
    return `${baseWebsite.replace(/\/$/, '')}${url}`
  }
  return url
}

function cleanDisplayUrl(url?: string): string {
  if (!url) return ''
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '')
}

function getQrImageUrl(targetUrl: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=2&data=${encodeURIComponent(targetUrl)}`
}

function LanguageRing({ label, percent }: { label: string; percent: number }) {
  const radius = 26
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - Math.max(0, Math.min(100, percent)) / 100)
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[11px] font-medium text-neutral-700">{label}</span>
      <div className="relative h-14 w-14 flex items-center justify-center">
        <svg className="h-14 w-14 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="4" />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#111827"
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-[11px] font-semibold text-neutral-800">{percent}%</span>
      </div>
    </div>
  )
}

function ProficiencyBars({ percent }: { percent: number }) {
  const filled = Math.max(1, Math.min(5, Math.round(percent / 20)))
  return (
    <div className="flex gap-1 mt-1">
      {[1, 2, 3, 4, 5].map((segment) => (
        <span
          key={segment}
          className={`h-2 flex-1 rounded-[1px] ${segment <= filled ? 'bg-[#1f80b8]' : 'bg-neutral-200'}`}
        />
      ))}
    </div>
  )
}

interface FlowBlock {
  key: string
  keepWithNext?: boolean
  sectionStart?: string
  sectionGroup?: string
  node: React.ReactNode
}

function buildClassicBlocks(params: {
  data: CvRenderData
  cvBadge: string
  showPhotoAndQr: boolean
  publicUrl: string
}): FlowBlock[] {
  const { data, cvBadge, showPhotoAndQr, publicUrl } = params
  const t = CV_LABELS[data.language === 'es' ? 'es' : 'en']
  const blocks: FlowBlock[] = []

  // Header
  blocks.push({
    key: 'header',
    node: (
      <div className="flex items-start justify-between gap-6 pb-6">
        <div className="flex items-start gap-6">
          {showPhotoAndQr && (
            <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-neutral-900 text-white flex items-center justify-center text-2xl font-bold">
              {data.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.photoUrl}
                  alt={data.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                data.fullName
                  .split(' ')
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase()
              )}
            </div>
          )}

          <div>
            <h1 className="text-2xl font-bold tracking-[0.14em] text-neutral-800 uppercase">
              {data.fullName}
            </h1>
            {data.headline && <p className="text-sm text-neutral-500 mt-0.5">{data.headline}</p>}

            <div className="mt-4 grid grid-cols-[88px_1fr] gap-y-1 text-sm">
              {data.phone && (
                <>
                  <span className="font-semibold text-neutral-800 border-r border-neutral-400 pr-3">
                    {t.phone}
                  </span>
                  <span className="pl-3 text-neutral-600">{data.phone}</span>
                </>
              )}
              {data.email && (
                <>
                  <span className="font-semibold text-neutral-800 border-r border-neutral-400 pr-3">
                    {t.email}
                  </span>
                  <span className="pl-3 text-neutral-600">{data.email}</span>
                </>
              )}
              {data.location && (
                <>
                  <span className="font-semibold text-neutral-800 border-r border-neutral-400 pr-3">
                    {t.address}
                  </span>
                  <span className="pl-3 text-neutral-600">{data.location}</span>
                </>
              )}
              {data.website && (
                <>
                  <span className="font-semibold text-neutral-800 border-r border-neutral-400 pr-3">
                    {t.portfolio}
                  </span>
                  <a
                    href={data.website}
                    target="_blank"
                    rel="noreferrer"
                    className="pl-3 text-neutral-700 underline underline-offset-2"
                  >
                    {cleanDisplayUrl(data.website)}
                  </a>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="text-xs font-bold tracking-[0.14em] text-neutral-700 uppercase">
            {cvBadge}
          </div>
          {showPhotoAndQr && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={getQrImageUrl(publicUrl)}
              alt={`QR code for ${cvBadge}`}
              className="h-24 w-24 border border-neutral-200 p-1 rounded"
            />
          )}
          <div className="flex items-center gap-2 text-neutral-900 mt-1">
            {data.website && (
              <a
                href={data.website}
                target="_blank"
                rel="noreferrer"
                aria-label="Website"
                className="h-7 w-7 rounded-full bg-neutral-900 text-white flex items-center justify-center"
              >
                <Globe className="h-4 w-4" />
              </a>
            )}
            {data.linkedinUrl && (
              <a
                href={data.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="h-7 w-7 rounded bg-neutral-900 text-white flex items-center justify-center"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    ),
  })

  // Professional Summary
  if (data.summary) {
    blocks.push({
      key: 'summary',
      node: (
        <div className="pb-6">
          <h2 className="text-xs font-bold tracking-[0.18em] text-neutral-800 uppercase border-b border-neutral-400 pb-1.5 mb-3">
            {t.summary}
          </h2>
          <p className="text-sm leading-relaxed text-neutral-700">{data.summary}</p>
        </div>
      ),
    })
  }

  // Work History
  if (data.experiences.length > 0) {
    blocks.push({
      key: 'exp-heading',
      keepWithNext: true,
      node: (
        <h2 className="text-xs font-bold tracking-[0.18em] text-neutral-800 uppercase border-b border-neutral-400 pb-1.5 mb-4">
          {t.workHistory}
        </h2>
      ),
    })
    data.experiences.forEach((exp, idx) => {
      blocks.push({
        key: `exp-${idx}`,
        node: (
          <div className="grid grid-cols-[150px_1fr] gap-0 pb-5">
            <div className="text-sm text-neutral-600 pr-4 pt-0.5 border-r border-neutral-300">
              {exp.period}
            </div>
            <div className="pl-5">
              <div className="font-bold text-neutral-900 text-[15px]">{exp.title}</div>
              <div className="text-sm text-neutral-600 mb-2">
                {exp.company}
                {exp.location ? `. ${exp.location}` : ''}
              </div>
              {exp.summary && (
                <p className="text-xs text-neutral-600 mb-2 leading-relaxed">{exp.summary}</p>
              )}
              {exp.highlights.length > 0 && (
                <ul className="list-disc pl-4 space-y-1.5 text-sm text-neutral-700">
                  {exp.highlights.map((h, hIdx) => (
                    <li key={hIdx}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ),
      })
    })
  }

  // Selected Projects
  if (data.projects.length > 0) {
    blocks.push({
      key: 'proj-heading',
      keepWithNext: true,
      sectionStart: 'projects',
      sectionGroup: 'projects',
      node: (
        <h2 className="text-xs font-bold tracking-[0.18em] text-neutral-800 uppercase border-b border-neutral-400 pb-1.5 mb-4 mt-2">
          {t.projects}
        </h2>
      ),
    })
    data.projects.forEach((proj, idx) => {
      const fullUrl = resolveFullUrl(proj.url, data.website)
      blocks.push({
        key: `proj-${idx}`,
        sectionGroup: 'projects',
        node: (
          <div className="pb-4">
            <div className="flex items-baseline justify-between gap-3">
              <div className="font-bold text-neutral-900 text-sm">
                {fullUrl ? (
                  <a
                    href={fullUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-neutral-900 hover:text-[#1f80b8] underline-offset-2 hover:underline"
                  >
                    {proj.name}
                  </a>
                ) : (
                  proj.name
                )}
                {proj.role ? (
                  <span className="font-normal text-neutral-600"> — {proj.role}</span>
                ) : null}
              </div>
              {fullUrl && (
                <a
                  href={fullUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-[#1f80b8] underline shrink-0"
                >
                  {cleanDisplayUrl(fullUrl)}
                </a>
              )}
            </div>
            {proj.summary && <p className="text-xs text-neutral-700 mt-1">{proj.summary}</p>}
            {proj.highlights.length > 0 && (
              <ul className="list-disc pl-4 mt-1 space-y-1 text-xs text-neutral-700">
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

  // Education
  if (data.education.length > 0) {
    blocks.push({
      key: 'edu-heading',
      keepWithNext: true,
      sectionStart: 'education',
      sectionGroup: 'education',
      node: (
        <h2 className="text-xs font-bold tracking-[0.18em] text-neutral-800 uppercase border-b border-neutral-400 pb-1.5 mb-4 mt-2">
          {t.education}
        </h2>
      ),
    })
    data.education.forEach((edu, idx) => {
      blocks.push({
        key: `edu-${idx}`,
        sectionGroup: 'education',
        node: (
          <div className="grid grid-cols-[150px_1fr] gap-0 pb-4">
            <div className="text-sm text-neutral-600 pr-4 pt-0.5 border-r border-neutral-300">
              {edu.period}
            </div>
            <div className="pl-5">
              <div className="font-bold text-neutral-900 text-sm">
                {edu.credential}
                {edu.institution ? (
                  <span className="font-normal text-neutral-700"> — {edu.institution}</span>
                ) : null}
                {edu.location ? (
                  <span className="font-normal text-neutral-500"> ({edu.location})</span>
                ) : null}
              </div>
              {edu.details && (
                <p className="text-xs text-neutral-600 mt-1 whitespace-pre-line">{edu.details}</p>
              )}
            </div>
          </div>
        ),
      })
    })
  }

  // Languages & Skills
  if (data.languages.length > 0 || data.skillGroups.length > 0) {
    blocks.push({
      key: 'lang-skills',
      node: (
        <div className="grid grid-cols-2 gap-8 pt-2">
          {data.languages.length > 0 && (
            <div>
              <h2 className="text-xs font-bold tracking-[0.18em] text-neutral-800 uppercase border-b border-neutral-400 pb-1.5 mb-4">
                {t.languages}
              </h2>
              <div className="space-y-3">
                {data.languages.map((lang, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-sm font-semibold text-neutral-800">
                      <span>{lang.language}</span>
                      <span className="text-xs font-normal text-neutral-500">
                        {lang.proficiencyLabel}
                      </span>
                    </div>
                    <ProficiencyBars percent={lang.percent} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.skillGroups.length > 0 && (
            <div>
              <h2 className="text-xs font-bold tracking-[0.18em] text-neutral-800 uppercase border-b border-neutral-400 pb-1.5 mb-4">
                {t.skills}
              </h2>
              <div className="space-y-3">
                {data.skillGroups.map((group, idx) => (
                  <div key={idx}>
                    <div className="text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                      {group.category}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.skills.map((s, sIdx) => (
                        <span
                          key={sIdx}
                          className={`text-xs px-2 py-0.5 rounded ${
                            s.matched
                              ? 'bg-[#1f80b8]/15 text-[#0f5c87] font-semibold'
                              : 'bg-neutral-100 text-neutral-700'
                          }`}
                        >
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ),
    })
  }

  return blocks
}

function PaginatedClassicTimelineTemplate({
  data,
  cvBadge,
  showPhotoAndQr,
  publicUrl,
  onPageCountChange,
}: {
  data: CvRenderData
  cvBadge: string
  showPhotoAndQr: boolean
  publicUrl: string
  onPageCountChange?: (count: number) => void
}) {
  const blocks = useMemo(
    () => buildClassicBlocks({ data, cvBadge, showPhotoAndQr, publicUrl }),
    [data, cvBadge, showPhotoAndQr, publicUrl],
  )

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

      if (block.sectionStart && currentPage.length > 0) {
        let sectionHeight = 0
        for (let j = i; j < blocks.length && blocks[j]?.sectionGroup === block.sectionStart; j++) {
          sectionHeight += heights[j] ?? 0
        }
        if (sectionHeight <= MAX_PAGE_CONTENT_PX) {
          requiredHeight = sectionHeight
        }
      }

      if (currentPage.length > 0 && currentHeight + requiredHeight > MAX_PAGE_CONTENT_PX) {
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
      data-cv-template={showPhotoAndQr ? 'P02' : 'P01'}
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
          className="cv-page bg-white text-neutral-800 shadow-2xl ring-1 ring-black/10 print:ring-0 print:shadow-none w-[816px] max-w-full min-h-[1056px] px-12 py-12 flex flex-col justify-between"
        >
          <div>
            {indices.map((blockIdx) => {
              const block = blocks[blockIdx]
              return block ? <React.Fragment key={block.key}>{block.node}</React.Fragment> : null
            })}
          </div>

          <div className="pt-4 text-right text-xs text-neutral-500">
            {pageIdx + 1}/{pageBuckets.length}
          </div>
        </div>
      ))}
    </div>
  )
}

function ModernCompactTemplate({
  data,
  cvBadge,
  publicUrl,
  onPageCountChange,
}: {
  data: CvRenderData
  cvBadge: string
  publicUrl: string
  onPageCountChange?: (count: number) => void
}) {
  const t = CV_LABELS[data.language === 'es' ? 'es' : 'en']
  const flatSkills = data.skillGroups.flatMap((g) => g.skills).slice(0, 14)

  useLayoutEffect(() => {
    onPageCountChange?.(1)
  }, [onPageCountChange])

  return (
    <div
      data-cv-template="P03"
      className="cv-print-sheet flex flex-col items-center font-sans"
    >
      <div className="cv-page bg-white text-neutral-800 shadow-2xl ring-1 ring-black/10 print:ring-0 print:shadow-none w-[816px] max-w-full min-h-[1056px] px-9 py-8 print:w-full print:min-h-0 print:px-0 print:py-0 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b-2 border-[#0d5c86]">
            <div>
              <h1 className="text-3xl font-bold tracking-wide text-neutral-800 uppercase">
                {data.fullName}
              </h1>
              {data.headline && <p className="text-sm text-neutral-600 mt-1">{data.headline}</p>}
            </div>

            <div className="flex items-start gap-4 shrink-0">
              <div className="space-y-1.5 text-right text-xs text-neutral-700">
                {data.phone && (
                  <div className="flex items-center justify-end gap-2">
                    <span>{data.phone}</span>
                    <span className="h-5 w-5 rounded-full bg-[#0d5c86] text-white flex items-center justify-center">
                      <Phone className="h-3 w-3" />
                    </span>
                  </div>
                )}
                {data.email && (
                  <div className="flex items-center justify-end gap-2">
                    <span>{data.email}</span>
                    <span className="h-5 w-5 rounded-full bg-[#0d5c86] text-white flex items-center justify-center">
                      <Mail className="h-3 w-3" />
                    </span>
                  </div>
                )}
                {data.website && (
                  <div className="flex items-center justify-end gap-2">
                    <span>{cleanDisplayUrl(data.website)}</span>
                    <span className="h-5 w-5 rounded-full bg-[#0d5c86] text-white flex items-center justify-center">
                      <Globe className="h-3 w-3" />
                    </span>
                  </div>
                )}
                {data.location && (
                  <div className="flex items-center justify-end gap-2">
                    <span>{data.location}</span>
                    <span className="h-5 w-5 rounded-full bg-[#0d5c86] text-white flex items-center justify-center">
                      <Home className="h-3 w-3" />
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center">
                <span className="text-[10px] font-bold tracking-[0.14em] text-neutral-700 mb-1">
                  {cvBadge}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getQrImageUrl(publicUrl)}
                  alt={`QR code for ${cvBadge}`}
                  className="h-20 w-20 border border-neutral-200 p-0.5"
                />
              </div>
            </div>
          </div>

          {/* Summary */}
          {data.summary && (
            <section className="py-4 text-center">
              <h2 className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-neutral-700 border-b border-neutral-300 pb-1 mb-2.5 px-6">
                {t.summaryShort}
              </h2>
              <p className="text-xs leading-relaxed text-neutral-700 text-left">{data.summary}</p>
            </section>
          )}

          {/* Two-Column Body */}
          <div className="grid grid-cols-[240px_1fr] gap-6 pt-2">
            {/* Left Rail */}
            <div className="space-y-6 border-r border-neutral-300 pr-5">
              {data.education.length > 0 && (
                <section>
                  <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-700 border-b border-neutral-300 pb-1 mb-3">
                    {t.education}
                  </h2>
                  <div className="space-y-3">
                    {data.education.map((edu, idx) => (
                      <div key={idx} className="text-xs">
                        <div className="font-bold text-neutral-900">{edu.institution}</div>
                        <div className="text-neutral-700">{edu.credential}</div>
                        {edu.period && (
                          <div className="text-neutral-500 text-[11px]">{edu.period}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {flatSkills.length > 0 && (
                <section>
                  <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-700 border-b border-neutral-300 pb-1 mb-3">
                    {t.skillsShort}
                  </h2>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-neutral-700">
                    {flatSkills.map((s, idx) => (
                      <li key={idx} className={s.matched ? 'font-semibold text-neutral-900' : ''}>
                        {s.name}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {data.languages.length > 0 && (
                <section>
                  <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-700 border-b border-neutral-300 pb-1 mb-3">
                    {t.languages}
                  </h2>
                  <div className="flex flex-wrap justify-between gap-2 pt-1">
                    {data.languages.slice(0, 3).map((lang, idx) => (
                      <LanguageRing key={idx} label={lang.language} percent={lang.percent} />
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right Rail */}
            <div className="space-y-5">
              {data.experiences.length > 0 && (
                <section>
                  <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-700 border-b border-neutral-300 pb-1 mb-3">
                    {t.experience}
                  </h2>
                  <div className="space-y-4">
                    {data.experiences.map((exp, idx) => (
                      <div key={idx}>
                        <div className="font-bold text-sm text-neutral-900">{exp.title}</div>
                        <div className="text-xs text-neutral-500 mb-1.5">
                          {exp.company}
                          {exp.location ? `, ${exp.location}` : ''}
                          {exp.period ? ` | ${exp.period}` : ''}
                        </div>
                        {exp.highlights.length > 0 && (
                          <ul className="list-disc pl-4 space-y-1 text-xs text-neutral-700">
                            {exp.highlights.map((h, hIdx) => (
                              <li key={hIdx}>{h}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {data.projects.length > 0 && (
                <section>
                  <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-700 border-b border-neutral-300 pb-1 mb-2.5">
                    {t.keyProjects}
                  </h2>
                  <div className="space-y-2.5">
                    {data.projects.slice(0, 3).map((proj, idx) => {
                      const fullUrl = resolveFullUrl(proj.url, data.website)
                      return (
                        <div key={idx} className="text-xs">
                          {fullUrl ? (
                            <a
                              href={fullUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-bold text-neutral-900 underline decoration-neutral-400 underline-offset-2"
                            >
                              {proj.name}
                            </a>
                          ) : (
                            <span className="font-bold text-neutral-900">{proj.name}</span>
                          )}
                          {proj.summary ? (
                            <span className="text-neutral-700"> — {proj.summary}</span>
                          ) : null}
                        </div>
                      )
                    })}
                  </div>
                </section>
              )}

              {data.linkedinUrl && (
                <div className="pt-2 flex flex-col items-center">
                  <a
                    href={data.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-neutral-700 px-5 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 transition"
                  >
                    <span>{t.readMoreLinkedIn}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                  <span className="text-[10px] text-neutral-500 mt-1">{data.linkedinUrl}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const CvDocumentView: React.FC<CvDocumentViewProps> = ({
  data,
  initialTemplate,
  initialView = 'cv',
  publicUrl,
  mode = 'web',
}) => {
  const [template, setTemplate] = useState<CvTemplateId>(initialTemplate || data.template || 'P01')
  const [view, setView] = useState<'cv' | 'cover-letter'>(initialView)
  const [pageCount, setPageCount] = useState<number>(1)
  const [docCanvasBg, setDocCanvasBg] = useState<string>('#2C2C2C')
  const cvBadge = `CV ${template}-${data.versionCode}`
  const docCode = view === 'cover-letter' ? `CL ${template}-${data.versionCode}` : cvBadge
  const isDocOnly = mode === 'doc'

  useEffect(() => {
    if (!isDocOnly || typeof window === 'undefined') return
    const syncParentBg = () => {
      try {
        if (window.parent && window.parent !== window) {
          const parentTheme = window.parent.document.documentElement.getAttribute('data-theme')
          const nextBg = parentTheme === 'light' ? '#FFFFFF' : '#2C2C2C'
          setDocCanvasBg(nextBg)
          document.body.style.backgroundColor = nextBg
        }
      } catch {
        // cross-origin fallback keeps #2C2C2C
      }
    }
    syncParentBg()
    try {
      if (window.parent && window.parent !== window) {
        const observer = new MutationObserver(syncParentBg)
        observer.observe(window.parent.document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme', 'class', 'style'],
        })
        return () => observer.disconnect()
      }
    } catch {
      // ignore
    }
  }, [isDocOnly])

  const codeSlug = `${template}-${data.versionCode}`
  const pdfFilename = formatDocumentFilename({
    kind: view,
    fullName: data.fullName,
    codeSlug,
  })

  const handleDownloadPdf = () => {
    const previousTitle = document.title
    document.title = pdfFilename
    window.print()
    window.setTimeout(() => {
      document.title = previousTitle
    }, 500)
  }

  useEffect(() => {
    if (typeof window === 'undefined') return
    document.title = pdfFilename
    const params = new URLSearchParams(window.location.search)
    if (params.get('print') === '1') {
      const timer = window.setTimeout(() => {
        window.print()
      }, 350)
      return () => window.clearTimeout(timer)
    }
  }, [pdfFilename])

  return (
    <div
      style={isDocOnly ? { backgroundColor: docCanvasBg } : undefined}
      className={
        isDocOnly
          ? 'cv-page-wrapper min-h-screen py-6 px-4 print:min-h-0 print:bg-white print:p-0'
          : 'cv-page-wrapper min-h-screen py-8 px-4 print:min-h-0 print:bg-white print:p-0'
      }
    >
      {/* Compact CV / Cover Letter switcher in doc preview (Job Applications only, hidden in PDF) */}
      {isDocOnly && data.coverLetter !== undefined && (
        <div className="print:hidden mx-auto max-w-[816px] mb-4 flex items-center justify-center">
          <div className="inline-flex items-center rounded-lg bg-black/30 backdrop-blur-sm p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setView('cv')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                view === 'cv'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              CV
            </button>
            <button
              type="button"
              onClick={() => setView('cover-letter')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                view === 'cover-letter'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              Cover Letter
            </button>
          </div>
        </div>
      )}

      {/* Controls Bar (shown only on public web visualizer; doc preview stays pure floating pages) */}
      {!isDocOnly && (
        <div className="print:hidden mx-auto max-w-[816px] mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/95 dark:bg-neutral-900/90 px-4 py-3 shadow-sm border border-neutral-200 dark:border-neutral-800">
          <div className="flex flex-wrap items-center gap-2">
            {data.coverLetter && (
              <div className="flex items-center rounded-lg bg-neutral-100 dark:bg-neutral-800 p-0.5 mr-2">
                <button
                  type="button"
                  onClick={() => setView('cv')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    view === 'cv'
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                      : 'text-neutral-600 dark:text-neutral-300'
                  }`}
                >
                  CV
                </button>
                <button
                  type="button"
                  onClick={() => setView('cover-letter')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    view === 'cover-letter'
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                      : 'text-neutral-600 dark:text-neutral-300'
                  }`}
                >
                  Cover Letter
                </button>
              </div>
            )}
            {view === 'cv' && (
              <>
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mr-1">
                  Template:
                </span>
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTemplate(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      template === t.id
                        ? 'bg-[#0d5c86] text-white'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                    }`}
                  >
                    {t.label} · {t.subtitle}
                  </button>
                ))}
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {typeof data.atsScore === 'number' && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                ATS {data.atsScore}/100
              </span>
            )}
            <span className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
              {docCode} {view === 'cv' ? `(${pageCount}p)` : '(1p)'}
            </span>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 dark:bg-white px-3.5 py-1.5 text-xs font-semibold text-white dark:text-neutral-900 hover:bg-neutral-700 dark:hover:bg-neutral-200 transition cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      )}

      {/* Rendered Paginated CV or Cover Letter Sheet */}
      {view === 'cover-letter' ? (
        <CoverLetterDocument data={data} />
      ) : template === 'P00' ? (
        <P00PureAtsTemplate data={data} onPageCountChange={setPageCount} />
      ) : template === 'P03' ? (
        <ModernCompactTemplate
          data={data}
          cvBadge={cvBadge}
          publicUrl={publicUrl}
          onPageCountChange={setPageCount}
        />
      ) : (
        <PaginatedClassicTimelineTemplate
          data={data}
          cvBadge={cvBadge}
          showPhotoAndQr={template === 'P02'}
          publicUrl={publicUrl}
          onPageCountChange={setPageCount}
        />
      )}
    </div>
  )
}
