'use client'

import React, { useState } from 'react'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'

function getScoreColor(score: number): string {
  if (score >= 80) return '#22c55e'
  if (score >= 60) return '#f59e0b'
  return '#ef4444'
}

function getScoreBg(score: number): string {
  if (score >= 80) return 'rgba(34, 197, 94, 0.14)'
  if (score >= 60) return 'rgba(245, 158, 11, 0.14)'
  return 'rgba(239, 68, 68, 0.14)'
}

function getScoreBorder(score: number): string {
  if (score >= 80) return 'rgba(34, 197, 94, 0.35)'
  if (score >= 60) return 'rgba(245, 158, 11, 0.35)'
  return 'rgba(239, 68, 68, 0.35)'
}

export const CvGeneratorPanel: React.FC = () => {
  const { id } = useDocumentInfo()
  const [loading, setLoading] = useState(false)
  const [loadingCoverLetter, setLoadingCoverLetter] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const formState = useFormFields(([fields]) => ({
    jobUrl: (fields.jobUrl?.value as string) || '',
    rawJobDescription: (fields.rawJobDescription?.value as string) || '',
    parentCv: fields.parentCv?.value as string | number | { id: string | number } | undefined,
    jobTitle: (fields.jobTitle?.value as string) || '',
    company: (fields.company?.value as string) || '',
    recruiterName: (fields.recruiterName?.value as string) || '',
    coverLetter: (fields.coverLetter?.value as string) || '',
    source: (fields.source?.value as string) || 'manual',
    targetLanguage: (fields.targetLanguage?.value as string) || 'auto',
    customInstructions: (fields.customInstructions?.value as string) || '',
    atsScore: typeof fields.atsScore?.value === 'number' ? fields.atsScore.value : null,
    keywordMatch:
      typeof fields['atsBreakdown.keywordMatch']?.value === 'number'
        ? fields['atsBreakdown.keywordMatch'].value
        : null,
    experienceAlignment:
      typeof fields['atsBreakdown.experienceAlignment']?.value === 'number'
        ? fields['atsBreakdown.experienceAlignment'].value
        : null,
    skillsCoverage:
      typeof fields['atsBreakdown.skillsCoverage']?.value === 'number'
        ? fields['atsBreakdown.skillsCoverage'].value
        : null,
    impactAndClarity:
      typeof fields['atsBreakdown.impactAndClarity']?.value === 'number'
        ? fields['atsBreakdown.impactAndClarity'].value
        : null,
    aiStatus: (fields.aiStatus?.value as string) || 'idle',
    aiModel: (fields.aiModel?.value as string) || '',
    aiError: (fields.aiError?.value as string) || '',
  }))

  const handleGenerate = async (refetchUrl = false) => {
    setMessage(null)

    if (!formState.jobUrl.trim() && !formState.rawJobDescription.trim()) {
      setMessage({
        type: 'error',
        text: 'Paste a job description / recruiter message or enter a Job Posting URL first.',
      })
      return
    }

    setLoading(true)
    try {
      const parentCvId =
        formState.parentCv && typeof formState.parentCv === 'object'
          ? formState.parentCv.id
          : formState.parentCv

      const response = await fetch('/api/job-applications/generate-cv', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(id ? { jobApplicationId: id } : {}),
          ...(parentCvId ? { parentCvId } : {}),
          jobUrl: formState.jobUrl.trim() || undefined,
          rawJobDescription: formState.rawJobDescription.trim() || undefined,
          jobTitle: formState.jobTitle.trim() || undefined,
          company: formState.company.trim() || undefined,
          source: formState.source || undefined,
          targetLanguage: formState.targetLanguage || 'auto',
          customInstructions: formState.customInstructions.trim() || undefined,
          refetchUrl,
        }),
      })

      const json = (await response.json()) as {
        success: boolean
        error?: string
        data?: {
          jobApplicationId: string | number
          linkedCvId?: string | number
          linkedCvSlug?: string
          cvAction?: 'cloned' | 'updated' | 'kept'
          ats: { score: number }
          modelUsed: string
          warnings?: string[]
        }
      }

      if (!response.ok || !json.success || !json.data) {
        setMessage({
          type: 'error',
          text: json.error || `Generation failed (HTTP ${response.status}).`,
        })
        return
      }

      const warningText =
        json.data.warnings && json.data.warnings.length > 0
          ? ` ${json.data.warnings.join(' ')}`
          : ''

      const actionLabel =
        json.data.cvAction === 'cloned'
          ? `Created & linked new CV ${json.data.linkedCvSlug || `#${json.data.linkedCvId}`}`
          : json.data.cvAction === 'kept'
            ? `Kept existing CV (${json.data.ats.score}/100)`
            : `Updated linked CV ${json.data.linkedCvSlug || `#${json.data.linkedCvId}`} in place`

      setMessage({
        type: 'success',
        text: `${actionLabel} — ATS Score: ${json.data.ats.score}/100 (${json.data.modelUsed}).${warningText}`,
      })

      if (json.data.cvAction !== 'kept') {
        const targetUrl = `/admin/collections/job-applications/${json.data.jobApplicationId}`
        window.location.href = targetUrl
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Network error calling CV generator.',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateCoverLetter = async () => {
    setMessage(null)

    if (!formState.rawJobDescription.trim()) {
      setMessage({
        type: 'error',
        text: 'Paste a job description or recruiter message first to generate a cover letter.',
      })
      return
    }

    setLoadingCoverLetter(true)
    try {
      const parentCvId =
        formState.parentCv && typeof formState.parentCv === 'object'
          ? formState.parentCv.id
          : formState.parentCv

      const response = await fetch('/api/job-applications/generate-cover-letter', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(id ? { jobApplicationId: id } : {}),
          ...(parentCvId ? { parentCvId } : {}),
          rawJobDescription: formState.rawJobDescription.trim(),
          jobTitle: formState.jobTitle.trim() || undefined,
          company: formState.company.trim() || undefined,
          recruiterName: formState.recruiterName.trim() || undefined,
          targetLanguage: formState.targetLanguage || 'auto',
          customInstructions: formState.customInstructions.trim() || undefined,
        }),
      })

      const json = (await response.json()) as {
        success: boolean
        error?: string
        data?: { jobApplicationId: string | number; modelUsed: string }
      }

      if (!response.ok || !json.success || !json.data) {
        setMessage({
          type: 'error',
          text: json.error || `Cover letter generation failed (HTTP ${response.status}).`,
        })
        return
      }

      setMessage({
        type: 'success',
        text: `Cover letter generated (${json.data.modelUsed}). Reloading document...`,
      })

      window.location.href = `/admin/collections/job-applications/${json.data.jobApplicationId}`
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Network error calling cover letter generator.',
      })
    } finally {
      setLoadingCoverLetter(false)
    }
  }

  const isBusy = loading || loadingCoverLetter
  const linkedCvId =
    formState.parentCv && typeof formState.parentCv === 'object'
      ? formState.parentCv.id
      : formState.parentCv

  const metrics = [
    { label: 'Keywords', value: formState.keywordMatch },
    { label: 'Experience', value: formState.experienceAlignment },
    { label: 'Skills', value: formState.skillsCoverage },
    { label: 'Impact', value: formState.impactAndClarity },
  ].filter((m): m is { label: string; value: number } => m.value !== null)

  return (
    <div
      style={{
        border: '1px solid var(--theme-elevation-250)',
        borderRadius: '8px',
        padding: '14px 16px',
        marginBottom: '20px',
        background: 'var(--theme-elevation-100)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      {/* Header Row: Title + ATS Score Badge + Open Linked CV */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--theme-text)' }}>
            ATS Optimizer
          </span>
          {formState.atsScore !== null && (
            <span
              style={{
                padding: '2px 9px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
                color: getScoreColor(formState.atsScore),
                background: getScoreBg(formState.atsScore),
                border: `1px solid ${getScoreBorder(formState.atsScore)}`,
              }}
            >
              {formState.atsScore}% ATS
            </span>
          )}
        </div>

        {linkedCvId && (
          <a
            href={`/admin/collections/cvs/${linkedCvId}`}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              border: '1px solid var(--theme-elevation-300)',
              background: 'var(--theme-elevation-150)',
              color: 'var(--theme-text)',
              fontSize: '12px',
              fontWeight: 500,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            Edit Linked CV ↗
          </a>
        )}
      </div>

      {/* Action Buttons Row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
        <button
          type="button"
          disabled={isBusy}
          onClick={() => handleGenerate(false)}
          style={{
            padding: '7px 14px',
            borderRadius: '6px',
            border: '1px solid transparent',
            background: isBusy ? 'var(--theme-elevation-350)' : '#2563eb',
            color: '#ffffff',
            fontSize: '13px',
            fontWeight: 600,
            cursor: isBusy ? 'not-allowed' : 'pointer',
          }}
        >
          {loading
            ? 'Optimizing CV...'
            : formState.atsScore !== null
              ? 'Optimize CV'
              : 'Generate Tailored CV'}
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={handleGenerateCoverLetter}
          style={{
            padding: '7px 14px',
            borderRadius: '6px',
            border: '1px solid var(--theme-elevation-350)',
            background: 'var(--theme-elevation-150)',
            color: 'var(--theme-text)',
            fontSize: '13px',
            fontWeight: 500,
            cursor: isBusy ? 'not-allowed' : 'pointer',
          }}
        >
          {loadingCoverLetter
            ? 'Generating Cover Letter...'
            : formState.coverLetter.trim()
              ? 'Regenerate Cover Letter'
              : 'Generate Cover Letter'}
        </button>

        {formState.jobUrl.trim() && formState.rawJobDescription.trim() && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleGenerate(true)}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: '1px solid var(--theme-elevation-300)',
              background: 'transparent',
              color: 'var(--theme-elevation-800)',
              fontSize: '12px',
              fontWeight: 500,
              cursor: isBusy ? 'not-allowed' : 'pointer',
            }}
          >
            Re-fetch URL
          </button>
        )}
      </div>

      {/* Compact 4-Column Breakdown Grid */}
      {metrics.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${metrics.length}, minmax(0, 1fr))`,
            gap: '8px',
            paddingTop: '10px',
            borderTop: '1px solid var(--theme-elevation-200)',
          }}
        >
          {metrics.map((metric) => (
            <div
              key={metric.label}
              style={{
                padding: '6px 10px',
                borderRadius: '6px',
                background: 'var(--theme-elevation-50)',
                border: '1px solid var(--theme-elevation-200)',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
              }}
            >
              <span style={{ fontSize: '11px', color: 'var(--theme-elevation-650)' }}>
                {metric.label}
              </span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--theme-text)' }}>
                {metric.value}%
              </span>
            </div>
          ))}
        </div>
      )}

      {message && (
        <div
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            background:
              message.type === 'error' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(34, 197, 94, 0.12)',
            color: message.type === 'error' ? '#f87171' : '#4ade80',
            border: `1px solid ${message.type === 'error' ? 'rgba(239, 68, 68, 0.35)' : 'rgba(34, 197, 94, 0.35)'}`,
          }}
        >
          {message.text}
        </div>
      )}

      {!message && formState.aiStatus === 'failed' && formState.aiError && (
        <div
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            background: 'rgba(239, 68, 68, 0.1)',
            color: '#f87171',
            border: '1px solid rgba(239, 68, 68, 0.3)',
          }}
        >
          Last AI error: {formState.aiError}
        </div>
      )}
    </div>
  )
}

export default CvGeneratorPanel
