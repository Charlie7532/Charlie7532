'use client'

import React from 'react'

import type { CvRenderData } from './cvDataMapper'

function cleanUrl(url?: string): string {
  if (!url) return ''
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '')
}

/**
 * Clean 1-page US Letter formal Cover Letter matching the P00/CV Profile header.
 */
export function CoverLetterDocument({ data }: { data: CvRenderData }) {
  const isEs = data.language === 'es'
  const contactParts = [
    data.location,
    data.phone,
    data.email,
    data.website ? cleanUrl(data.website) : '',
    data.linkedinUrl ? cleanUrl(data.linkedinUrl) : '',
  ].filter(Boolean)

  const today = new Intl.DateTimeFormat(isEs ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  const paragraphs = (data.coverLetter || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

  const salutation = data.recruiterName
    ? isEs
      ? `Estimado/a ${data.recruiterName},`
      : `Dear ${data.recruiterName},`
    : isEs
      ? 'Estimado equipo de selección,'
      : 'Dear Hiring Team,'

  const closing = isEs ? 'Atentamente,' : 'Sincerely,'

  return (
    <div data-cv-template="CL" className="cv-print-sheet flex flex-col items-center font-sans">
      <div className="cv-page bg-white text-black shadow-2xl ring-1 ring-black/10 print:ring-0 print:shadow-none w-[816px] max-w-full min-h-[1056px] px-14 py-12 flex flex-col justify-between">
        <div>
          {/* Matching Candidate Header */}
          <div className="pb-4 mb-8 border-b border-neutral-900">
            <h1 className="text-[22px] font-bold tracking-wide text-black uppercase leading-tight">
              {data.fullName}
            </h1>
            {data.headline && (
              <p className="text-[13px] font-medium text-neutral-800 mt-0.5">{data.headline}</p>
            )}
            {contactParts.length > 0 && (
              <p className="text-[11.5px] text-neutral-700 mt-1.5 leading-snug">
                {contactParts.join('  |  ')}
              </p>
            )}
          </div>

          {/* Date & Recipient */}
          <div className="text-[12.5px] text-neutral-800 mb-6 space-y-1">
            <div>{today}</div>
            {(data.recruiterName || data.company || data.targetRoleLabel) && (
              <div className="pt-3">
                {data.recruiterName && <div className="font-semibold">{data.recruiterName}</div>}
                {data.company && <div>{data.company}</div>}
                {data.targetRoleLabel && (
                  <div className="text-neutral-600 text-[12px] mt-0.5">
                    {isEs ? 'Asunto:' : 'Re:'} {data.targetRoleLabel}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Salutation */}
          <p className="text-[13px] text-neutral-900 mb-4">{salutation}</p>

          {/* Body Paragraphs */}
          <div className="space-y-4 text-[13px] leading-[1.65] text-neutral-900">
            {paragraphs.length > 0 ? (
              paragraphs.map((p, idx) => <p key={idx}>{p}</p>)
            ) : (
              <p className="italic text-neutral-500">
                {isEs
                  ? 'Aún no se ha generado una carta de presentación para esta postulación.'
                  : 'No cover letter has been written or generated for this application yet.'}
              </p>
            )}
          </div>

          {/* Signature */}
          <div className="mt-8 text-[13px] text-neutral-900">
            <p className="mb-4">{closing}</p>
            <p className="font-bold text-black">{data.fullName}</p>
            {data.email && <p className="text-[12px] text-neutral-600">{data.email}</p>}
            {data.website && (
              <p className="text-[12px] text-neutral-600">{cleanUrl(data.website)}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
