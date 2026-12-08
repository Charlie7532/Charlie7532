'use client'

import React from 'react'
import { type RowLabelProps, useRowLabel } from '@payloadcms/ui'

function formatFallback(prefix: string, rowNumber?: number): string {
  return `${prefix} ${rowNumber !== undefined ? String(rowNumber + 1).padStart(2, '0') : ''}`.trim()
}

export const ExperienceRowLabel: React.FC<RowLabelProps> = () => {
  const { data, rowNumber } = useRowLabel<{ title?: string; company?: string }>()
  const label = [data?.title, data?.company].filter(Boolean).join(' — ')
  return <span>{label || formatFallback('Experience', rowNumber)}</span>
}

export const SkillGroupRowLabel: React.FC<RowLabelProps> = () => {
  const { data, rowNumber } = useRowLabel<{ category?: string }>()
  return <span>{data?.category || formatFallback('Skill Category', rowNumber)}</span>
}

export const ProjectRowLabel: React.FC<RowLabelProps> = () => {
  const { data, rowNumber } = useRowLabel<{ name?: string; role?: string }>()
  const label = [data?.name, data?.role].filter(Boolean).join(' — ')
  return <span>{label || formatFallback('Project', rowNumber)}</span>
}

export const EducationRowLabel: React.FC<RowLabelProps> = () => {
  const { data, rowNumber } = useRowLabel<{
    credential?: string
    institutionName?: string
    institution?: string
  }>()
  const inst = data?.institutionName || data?.institution
  const label = [data?.credential, inst].filter(Boolean).join(' — ')
  return <span>{label || formatFallback('Education', rowNumber)}</span>
}

export const LanguageRowLabel: React.FC<RowLabelProps> = () => {
  const { data, rowNumber } = useRowLabel<{ language?: string; proficiency?: string }>()
  const label = data?.language
    ? data.proficiency
      ? `${data.language} (${data.proficiency})`
      : data.language
    : ''
  return <span>{label || formatFallback('Language', rowNumber)}</span>
}
