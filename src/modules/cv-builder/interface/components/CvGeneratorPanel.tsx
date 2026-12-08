'use client'

import React, { useState } from 'react'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'

function getScoreColor(score: number): string {
  if (score >= 80) return '#15803d'
  if (score >= 60) return '#b45309'
  return '#b91c1c'
}

function getScoreBg(score: number): string {
  if (score >= 80) return 'rgba(21, 128, 61, 0.12)'
  if (score >= 60) return 'rgba(180, 83, 9, 0.12)'
  return 'rgba(185, 28, 28, 0.12)'
}

export const CvGeneratorPanel: React.FC = () => {
  const { id } = useDocumentInfo()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const formState = useFormFields(([fields]) => ({
    jobUrl: (fields.jobUrl?.value as string) || '',
    rawJobDescription: (fields.rawJobDescription?.value as string) || '',
    parentCv: fields.parentCv?.value as string | number | { id: string | number } | undefined,
    jobTitle: (fields.jobTitle?.value as string) || '',
    company: (fields.company?.value as string) || '',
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
          ? ` Note: ${json.data.warnings.join(' ')}`
          : ''

      setMessage({
        type: 'success',
        text: `Tailored CV generated (ATS Score: ${json.data.ats.score}/100 using ${json.data.modelUsed}). Reloading document...${warningText}`,
      })

      const targetUrl = `/admin/collections/job-applications/${json.data.jobApplicationId}`
      window.location.href = targetUrl
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Network error calling CV generator.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        border: '1px solid var(--theme-elevation-200)',
        borderRadius: '8px',
        padding: '16px 20px',
        marginBottom: '20px',
        background: 'var(--theme-elevation-50)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div>
          <div style={{ fontWeight: 600, fontSize: '15px' }}>AI CV Tailoring & ATS Optimizer</div>
          <div style={{ fontSize: '12px', color: 'var(--theme-elevation-650)', marginTop: '2px' }}>
            Paste a recruiter message or job description (or a public LinkedIn/job URL) and generate
            a grounded, ATS-optimized CV from your Master CV.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {formState.jobUrl.trim() && formState.rawJobDescription.trim() && (
            <button
              type="button"
              disabled={loading}
              onClick={() => handleGenerate(true)}
              style={{
                padding: '8px 12px',
                borderRadius: '6px',
                border: '1px solid var(--theme-elevation-300)',
                background: 'transparent',
                color: 'var(--theme-text)',
                fontSize: '13px',
                fontWeight: 500,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              Re-fetch URL & Regenerate
            </button>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => handleGenerate(false)}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              background: loading ? 'var(--theme-elevation-400)' : '#2563eb',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading
              ? 'Generating ATS CV...'
              : formState.atsScore !== null
                ? 'Re-optimize Tailored CV'
                : 'Generate Tailored CV'}
          </button>
        </div>
      </div>

      {formState.atsScore !== null && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '12px',
            paddingTop: '10px',
            borderTop: '1px solid var(--theme-elevation-150)',
            fontSize: '12px',
          }}
        >
          <span
            style={{
              padding: '4px 10px',
              borderRadius: '999px',
              fontWeight: 700,
              color: getScoreColor(formState.atsScore),
              background: getScoreBg(formState.atsScore),
            }}
          >
            ATS Score: {formState.atsScore}/100
          </span>
          {formState.keywordMatch !== null && (
            <span>Keywords: <strong>{formState.keywordMatch}%</strong></span>
          )}
          {formState.experienceAlignment !== null && (
            <span>Experience Fit: <strong>{formState.experienceAlignment}%</strong></span>
          )}
          {formState.skillsCoverage !== null && (
            <span>Skills: <strong>{formState.skillsCoverage}%</strong></span>
          )}
          {formState.impactAndClarity !== null && (
            <span>Impact & Clarity: <strong>{formState.impactAndClarity}%</strong></span>
          )}
          {formState.aiModel && (
            <span style={{ color: 'var(--theme-elevation-600)', marginLeft: 'auto' }}>
              Model: {formState.aiModel}
            </span>
          )}
        </div>
      )}

      {message && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: '6px',
            fontSize: '13px',
            background:
              message.type === 'error' ? 'rgba(185, 28, 28, 0.1)' : 'rgba(21, 128, 61, 0.1)',
            color: message.type === 'error' ? '#b91c1c' : '#15803d',
            border: `1px solid ${message.type === 'error' ? 'rgba(185, 28, 28, 0.3)' : 'rgba(21, 128, 61, 0.3)'}`,
          }}
        >
          {message.text}
        </div>
      )}

      {!message && formState.aiStatus === 'failed' && formState.aiError && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            background: 'rgba(185, 28, 28, 0.08)',
            color: '#b91c1c',
          }}
        >
          Last AI error: {formState.aiError}
        </div>
      )}
    </div>
  )
}

export default CvGeneratorPanel
