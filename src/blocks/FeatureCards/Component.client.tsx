'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'
import { getBlockPaddingClass, type BlockPaddingSize } from '@/fields/blockSpacing'
import type { FeatureCardsBlock } from '@/payload-types'

type Props = {
  className?: string
  columns?: 'auto' | '2' | '3' | '4' | null
  paddingTop?: BlockPaddingSize | null
  paddingBottom?: BlockPaddingSize | null
} & Omit<FeatureCardsBlock, 'eyebrow' | 'title' | 'description'>

const GRID_COLS_CLASS: Record<string, string> = {
  '2': 'grid-cols-1 md:grid-cols-2',
  '3': 'grid-cols-1 md:grid-cols-3',
  '4': 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}

export const FeatureCardsClient: React.FC<Props> = ({
  features,
  columns = 'auto',
  paddingTop = 'md',
  paddingBottom = 'md',
  className,
}) => {
  const paddingClass = getBlockPaddingClass(paddingTop, paddingBottom, 'md')
  const gridColsClass =
    columns && columns !== 'auto'
      ? (GRID_COLS_CLASS[columns] ?? GRID_COLS_CLASS['2'])
      : features && features.length === 3
        ? GRID_COLS_CLASS['3']
        : GRID_COLS_CLASS['2']

  return (
    <section className={cn('not-prose w-full', paddingClass, className)}>
      <div className="mx-auto max-w-6xl">
        <div className={cn('grid gap-6', gridColsClass)}>
          {features?.map((feature, index) => (
            <motion.div
              key={feature.id ?? index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.08 * index }}
              className="neu-raised flex flex-col overflow-hidden rounded-2xl"
            >
              {feature.image && (
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-2xl">
                  <Media
                    resource={feature.image}
                    fill
                    imgClassName="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
              <div className="flex flex-col gap-2 p-5">
                {feature.title && (
                  <h4 className="text-base font-semibold text-foreground">{feature.title}</h4>
                )}
                {feature.description && (
                  <p className="text-sm leading-relaxed text-muted">{feature.description}</p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
