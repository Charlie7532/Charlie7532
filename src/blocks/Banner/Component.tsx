'use client'

import type { BannerBlock as BannerBlockProps } from '@/payload-types'

import { Alert } from '@heroui/react'
import { cn } from '@/utilities/ui'
import { getBlockPaddingClass, type BlockPaddingSize } from '@/fields/blockSpacing'
import React from 'react'
import RichText from '@/components/RichText'

type Props = {
  className?: string
  paddingTop?: BlockPaddingSize | null
  paddingBottom?: BlockPaddingSize | null
} & Omit<BannerBlockProps, 'style'> & {
  style: BannerBlockProps['style'] | 'callout'
}

// Map banner style to HeroUI Alert color
const colorMap: Record<string, 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'> = {
  info: 'default',
  error: 'danger',
  success: 'success',
  warning: 'warning',
}

export const BannerBlock: React.FC<Props> = ({
  className,
  content,
  style,
  paddingTop = 'md',
  paddingBottom = 'md',
}) => {
  const paddingClass = getBlockPaddingClass(paddingTop, paddingBottom, 'md')

  if (style === 'callout') {
    return (
      <div className={cn('not-prose mx-auto w-full max-w-2xl', paddingClass, className)}>
        <div className="neu-raised rounded-2xl px-8 py-10 text-center">
          <RichText data={content} enableGutter={false} enableProse={false} />
        </div>
      </div>
    )
  }

  return (
    <div className={cn('mx-auto w-full', paddingClass, className)}>
      <Alert color={colorMap[style || 'info'] || 'default'}>
        <RichText data={content} enableGutter={false} enableProse={false} />
      </Alert>
    </div>
  )
}
