import React, { useId } from 'react'
import { cn } from '@/utilities/ui'
import { getBlockPaddingClass, type BlockPaddingSize } from '@/fields/blockSpacing'

type BadgeSize = 'sm' | 'md' | 'lg'
type BadgeAlignment = 'left' | 'center' | 'right'

type AppStoreBadgesBlockProps = {
  blockType?: 'appStoreBadges'
  heading?: string | null
  description?: string | null
  showAppStore?: boolean | null
  appStoreUrl?: string | null
  showGooglePlay?: boolean | null
  googlePlayUrl?: string | null
  alignment?: BadgeAlignment | null
  size?: BadgeSize | null
  wrapInCard?: boolean | null
  paddingTop?: BlockPaddingSize | null
  paddingBottom?: BlockPaddingSize | null
  className?: string
}

const ALIGN_JUSTIFY_CLASS: Record<BadgeAlignment, string> = {
  left: 'justify-start',
  center: 'justify-center',
  right: 'justify-end',
}

const ALIGN_TEXT_CLASS: Record<BadgeAlignment, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

const BADGE_SIZE_CLASSES: Record<
  BadgeSize,
  {
    container: string
    icon: string
    topText: string
    bottomText: string
    googleTopText: string
  }
> = {
  sm: {
    container: 'h-[46px] px-3.5 gap-2.5 min-w-[152px]',
    icon: 'w-[22px] h-[22px]',
    topText: 'text-[9px] mb-[1px]',
    googleTopText: 'text-[8.5px] mb-[1.5px]',
    bottomText: 'text-[17px]',
  },
  md: {
    container: 'h-[54px] px-4 gap-3 min-w-[176px]',
    icon: 'w-[26px] h-[26px]',
    topText: 'text-[10.5px] mb-[1.5px]',
    googleTopText: 'text-[10px] mb-[2px]',
    bottomText: 'text-[20px]',
  },
  lg: {
    container: 'h-[62px] px-5 gap-3.5 min-w-[202px]',
    icon: 'w-[30px] h-[30px]',
    topText: 'text-[12px] mb-[2px]',
    googleTopText: 'text-[11px] mb-[2px]',
    bottomText: 'text-[23px]',
  },
}

const getSafeHref = (url?: string | null): string | null => {
  if (!url) return null
  const trimmed = url.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null
  } catch {
    return null
  }
}

const BASE_BADGE_CLASS =
  'inline-flex items-center rounded-[10px] bg-black text-white no-underline border-[1.5px] border-[#a6a6a6] shadow-sm select-none shrink-0'

const INTERACTIVE_BADGE_CLASS =
  'transition-all duration-200 hover:-translate-y-0.5 hover:border-white/80 hover:shadow-md active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'

const AppleLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 384 512"
    fill="currentColor"
    aria-hidden="true"
    className={cn('shrink-0', className)}
  >
    <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
  </svg>
)

const GooglePlayLogo: React.FC<{ className?: string; clipId: string }> = ({
  className,
  clipId,
}) => (
  <svg viewBox="0 0 512 512" aria-hidden="true" className={cn('shrink-0', className)}>
    <defs>
      <clipPath id={clipId}>
        <path d="M 48 64 Q 48 26 81 44 L 444 240 Q 476 256 444 272 L 81 468 Q 48 486 48 448 Z" />
      </clipPath>
    </defs>
    <g clipPath={`url(#${clipId})`}>
      <path d="M 40 20 L 268 256 L 40 492 Z" fill="#4285F4" />
      <path d="M 40 20 L 352 172 L 268 256 Z" fill="#34A853" />
      <path d="M 40 492 L 268 256 L 352 340 Z" fill="#EA4335" />
      <path d="M 352 172 L 490 256 L 352 340 L 268 256 Z" fill="#FBBC04" />
    </g>
  </svg>
)

const BadgeWrapper: React.FC<{
  href: string | null
  ariaLabel: string
  className: string
  children: React.ReactNode
}> = ({ href, ariaLabel, className, children }) => {
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        className={cn(BASE_BADGE_CLASS, INTERACTIVE_BADGE_CLASS, className)}
      >
        {children}
      </a>
    )
  }

  return (
    <div role="img" aria-label={ariaLabel} className={cn(BASE_BADGE_CLASS, className)}>
      {children}
    </div>
  )
}

export const AppStoreBadgesBlock: React.FC<AppStoreBadgesBlockProps> = ({
  heading,
  description,
  showAppStore = true,
  appStoreUrl,
  showGooglePlay = true,
  googlePlayUrl,
  alignment = 'center',
  size = 'md',
  wrapInCard = false,
  paddingTop = 'md',
  paddingBottom = 'md',
  className,
}) => {
  const clipId = useId()
  const renderAppStore = showAppStore !== false
  const renderGooglePlay = showGooglePlay !== false

  if (!renderAppStore && !renderGooglePlay) return null

  const resolvedAlignment: BadgeAlignment =
    alignment && alignment in ALIGN_JUSTIFY_CLASS ? alignment : 'center'
  const resolvedSize: BadgeSize = size && size in BADGE_SIZE_CLASSES ? size : 'md'
  const sizing = BADGE_SIZE_CLASSES[resolvedSize]
  const paddingClass = getBlockPaddingClass(paddingTop, paddingBottom, 'md')
  const safeAppStoreHref = getSafeHref(appStoreUrl)
  const safeGooglePlayHref = getSafeHref(googlePlayUrl)

  const innerContent = (
    <div className="flex flex-col gap-4">
      {(heading || description) && (
        <div className={cn('flex flex-col gap-1', ALIGN_TEXT_CLASS[resolvedAlignment])}>
          {heading && <h3 className="text-lg font-semibold leading-snug">{heading}</h3>}
          {description && <p className="text-sm text-muted leading-relaxed">{description}</p>}
        </div>
      )}

      <div
        className={cn(
          'flex flex-wrap items-center gap-3.5 sm:gap-4',
          ALIGN_JUSTIFY_CLASS[resolvedAlignment],
        )}
      >
        {renderAppStore && (
          <BadgeWrapper
            href={safeAppStoreHref}
            ariaLabel={
              safeAppStoreHref ? 'Download on the App Store' : 'Available on the App Store'
            }
            className={sizing.container}
          >
            <AppleLogo className={sizing.icon} />
            <span className="flex flex-col leading-none text-left">
              <span className={cn('font-normal tracking-[-0.01em] text-white/95', sizing.topText)}>
                Download on the
              </span>
              <span className={cn('font-semibold tracking-[-0.02em] text-white', sizing.bottomText)}>
                App Store
              </span>
            </span>
          </BadgeWrapper>
        )}

        {renderGooglePlay && (
          <BadgeWrapper
            href={safeGooglePlayHref}
            ariaLabel={safeGooglePlayHref ? 'Get it on Google Play' : 'Available on Google Play'}
            className={sizing.container}
          >
            <GooglePlayLogo className={sizing.icon} clipId={clipId} />
            <span className="flex flex-col leading-none text-left">
              <span
                className={cn(
                  'uppercase font-medium tracking-[0.04em] text-white/95',
                  sizing.googleTopText,
                )}
              >
                GET IT ON
              </span>
              <span
                className={cn('font-semibold tracking-[-0.015em] text-white', sizing.bottomText)}
              >
                Google Play
              </span>
            </span>
          </BadgeWrapper>
        )}
      </div>
    </div>
  )

  return (
    <div className={cn('not-prose', paddingClass, className)}>
      {wrapInCard ? (
        <div className="neu-raised rounded-2xl px-6 py-6 sm:px-8 sm:py-7">{innerContent}</div>
      ) : (
        innerContent
      )}
    </div>
  )
}
