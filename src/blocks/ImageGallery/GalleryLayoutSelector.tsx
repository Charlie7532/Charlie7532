'use client'

import React from 'react'
import type { SelectFieldClientProps } from 'payload'
import { FieldLabel, useField } from '@payloadcms/ui'

type LayoutValue = 'grid' | 'masonry' | 'collage' | 'carousel'

const LAYOUT_OPTIONS: Array<{
  value: LayoutValue
  label: string
  hint: string
  icon: React.ReactNode
}> = [
  {
    value: 'grid',
    label: 'Perfect Grid',
    hint: 'Uniform tiles',
    icon: (
      <svg width="36" height="28" viewBox="0 0 36 28" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="10" height="11.5" rx="2" fill="currentColor" opacity="0.85" />
        <rect x="13" y="1" width="10" height="11.5" rx="2" fill="currentColor" opacity="0.85" />
        <rect x="25" y="1" width="10" height="11.5" rx="2" fill="currentColor" opacity="0.85" />
        <rect x="1" y="15.5" width="10" height="11.5" rx="2" fill="currentColor" opacity="0.85" />
        <rect x="13" y="15.5" width="10" height="11.5" rx="2" fill="currentColor" opacity="0.85" />
        <rect x="25" y="15.5" width="10" height="11.5" rx="2" fill="currentColor" opacity="0.85" />
      </svg>
    ),
  },
  {
    value: 'masonry',
    label: 'Brick / Masonry',
    hint: 'Natural heights',
    icon: (
      <svg width="36" height="28" viewBox="0 0 36 28" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="10" height="15" rx="2" fill="currentColor" opacity="0.85" />
        <rect x="1" y="18.5" width="10" height="8.5" rx="2" fill="currentColor" opacity="0.55" />
        <rect x="13" y="1" width="10" height="9" rx="2" fill="currentColor" opacity="0.55" />
        <rect x="13" y="12.5" width="10" height="14.5" rx="2" fill="currentColor" opacity="0.85" />
        <rect x="25" y="1" width="10" height="12.5" rx="2" fill="currentColor" opacity="0.85" />
        <rect x="25" y="16" width="10" height="11" rx="2" fill="currentColor" opacity="0.55" />
      </svg>
    ),
  },
  {
    value: 'collage',
    label: 'Smart Collage',
    hint: 'Auto-fit 1V + 2H',
    icon: (
      <svg width="36" height="28" viewBox="0 0 36 28" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="13" height="26" rx="2" fill="currentColor" opacity="0.85" />
        <rect x="16.5" y="1" width="18.5" height="11.75" rx="2" fill="currentColor" opacity="0.65" />
        <rect x="16.5" y="15.25" width="18.5" height="11.75" rx="2" fill="currentColor" opacity="0.65" />
      </svg>
    ),
  },
  {
    value: 'carousel',
    label: 'Lateral Carousel',
    hint: 'Horizontal scroll',
    icon: (
      <svg width="36" height="28" viewBox="0 0 36 28" fill="none" aria-hidden="true">
        <rect x="0.5" y="5" width="5" height="18" rx="1.5" fill="currentColor" opacity="0.35" />
        <rect x="7.5" y="3" width="21" height="22" rx="2.5" fill="currentColor" opacity="0.88" />
        <rect x="30.5" y="5" width="5" height="18" rx="1.5" fill="currentColor" opacity="0.35" />
      </svg>
    ),
  },
]

export const GalleryLayoutSelector: React.FC<SelectFieldClientProps> = ({ field, path }) => {
  const { value, setValue } = useField<LayoutValue>({ path })
  const active: LayoutValue = value || 'grid'

  return (
    <div style={{ marginBottom: '1rem' }}>
      <FieldLabel htmlFor={`field-${path}`} label={field.label ?? 'Gallery Layout'} />
      <div
        role="radiogroup"
        aria-label="Gallery Layout"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
          gap: '8px',
          marginTop: '6px',
        }}
      >
        {LAYOUT_OPTIONS.map((opt) => {
          const isSelected = active === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setValue(opt.value)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '12px 8px',
                borderRadius: '8px',
                cursor: 'pointer',
                border: isSelected
                  ? '2px solid var(--color-text, #fff)'
                  : '1px solid var(--color-border, rgba(255,255,255,0.14))',
                background: isSelected
                  ? 'var(--color-bg-secondary, rgba(255,255,255,0.08))'
                  : 'transparent',
                color: 'var(--color-text, inherit)',
                opacity: isSelected ? 1 : 0.72,
                transition: 'all 0.15s ease',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {opt.icon}
              </span>
              <span style={{ fontSize: '12px', fontWeight: 600, lineHeight: 1.2 }}>
                {opt.label}
              </span>
              <span style={{ fontSize: '11px', opacity: 0.65, lineHeight: 1.1 }}>
                {opt.hint}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default GalleryLayoutSelector
