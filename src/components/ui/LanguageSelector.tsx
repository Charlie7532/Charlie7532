'use client'

import React from 'react'
import { LOCALE_LABELS, SUPPORTED_LOCALES, useLocale } from '@/providers/Locale'
import { cn } from '@/utilities/ui'

export interface LanguageSelectorProps {
  className?: string
  /**
   * 'neu' — tactile neumorphic inset track + raised active pill (for NeumorphicHeader / neu surfaces)
   * 'modern' — translucent pill for dark ModernHeader
   * 'default' — minimal bordered pill for Default/Minimal headers and mobile drawer
   */
  variant?: 'default' | 'neu' | 'modern'
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  className,
  variant = 'default',
}) => {
  const { selectedLocale, setLocale, isPending } = useLocale()

  const groupLabel = selectedLocale === 'es' ? 'Seleccionar idioma' : 'Select language'

  const containerClasses =
    variant === 'neu'
      ? 'neu-track inline-flex h-9 items-center gap-0.5 p-1'
      : variant === 'modern'
        ? 'inline-flex h-8 items-center gap-0.5 rounded-full bg-white/10 p-0.5'
        : 'inline-flex h-9 items-center gap-0.5 rounded-full border border-current/25 p-0.5'

  return (
    <div
      role="group"
      aria-label={groupLabel}
      data-language-selector
      className={cn(containerClasses, isPending && 'opacity-80', className)}
    >
      {SUPPORTED_LOCALES.map((code) => {
        const isActive = selectedLocale === code
        const label = LOCALE_LABELS[code]

        const buttonClasses =
          variant === 'neu'
            ? cn(
                'inline-flex h-7 cursor-pointer items-center justify-center rounded-full px-2.5 font-mono text-[11px] tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]',
                isActive
                  ? 'neu-chip font-semibold text-foreground'
                  : 'font-medium text-muted hover:text-foreground',
              )
            : variant === 'modern'
              ? cn(
                  'inline-flex h-7 cursor-pointer items-center justify-center rounded-full px-2.5 font-mono text-[11px] tracking-wide transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60',
                  isActive
                    ? 'bg-white/20 font-semibold text-white'
                    : 'font-medium text-white/70 hover:text-white',
                )
              : cn(
                  'inline-flex h-7 cursor-pointer items-center justify-center rounded-full px-2.5 font-mono text-[11px] tracking-wide transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40',
                  isActive
                    ? 'bg-foreground/10 font-semibold text-current'
                    : 'font-medium opacity-60 hover:opacity-100',
                )

        return (
          <button
            key={code}
            type="button"
            lang={code}
            title={label.native}
            aria-label={label.native}
            aria-pressed={isActive}
            onClick={() => setLocale(code)}
            className={buttonClasses}
          >
            {label.short}
          </button>
        )
      })}
    </div>
  )
}
