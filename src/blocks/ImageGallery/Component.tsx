'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { createPortal } from 'react-dom'
import NextImage from 'next/image'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { cn } from '@/utilities/ui'
import type { Media } from '@/payload-types'
import { LateralCarousel } from './LateralCarousel'

// ─── Types ────────────────────────────────────────────────────────────────────

type LegacyGalleryImage = {
  image: number | Media
  caption?: string | null
}

type ResolvedItem = {
  image: Media
  caption?: string | null
  index: number
  ratio: number
}

type Props = {
  images?: (number | Media | LegacyGalleryImage)[] | null
  layout?: 'grid' | 'masonry' | 'collage' | 'carousel' | null
  columns?: '2' | '3' | '4' | '5' | null
  masonryOrientation?: 'vertical' | 'horizontal' | null
  aspectRatio?: '4/3' | '16/9' | '1/1' | '3/2' | '3/4' | null
  gap?: 'none' | 'sm' | 'md' | 'lg' | null
  paddingTop?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | null
  paddingBottom?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | null
  showBorder?: boolean | null
  className?: string
}

// ─── Style Maps ───────────────────────────────────────────────────────────────

const PADDING_TOP_CLASS: Record<string, string> = {
  none: 'pt-0',
  sm: 'pt-3',
  md: 'pt-6',
  lg: 'pt-10',
  xl: 'pt-16',
}

const PADDING_BOTTOM_CLASS: Record<string, string> = {
  none: 'pb-0',
  sm: 'pb-3',
  md: 'pb-6',
  lg: 'pb-10',
  xl: 'pb-16',
}

const GAP_CLASS: Record<string, string> = {
  none: 'gap-0',
  sm: 'gap-1.5',
  md: 'gap-3',
  lg: 'gap-5',
}

const GRID_COLS_CLASS: Record<string, string> = {
  '2': 'grid-cols-1 sm:grid-cols-2',
  '3': 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
  '4': 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  '5': 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
}

const ASPECT_CLASS: Record<string, string> = {
  '4/3': 'aspect-[4/3]',
  '16/9': 'aspect-video',
  '1/1': 'aspect-square',
  '3/2': 'aspect-[3/2]',
  '3/4': 'aspect-[3/4]',
}

// ─── Smart Collage Grouping ───────────────────────────────────────────────────
// Reorders portraits and landscapes to form visually balanced collage rows:
// - 1 portrait + 2 stacked landscapes (alternating portrait left/right)
// - 2 or 3 landscapes side-by-side
// - 2 portraits side-by-side
// - Remaining single image as a feature tile

type CollageRow =
  | { kind: 'portrait-with-stack'; portrait: ResolvedItem; top: ResolvedItem; bottom: ResolvedItem; portraitRight: boolean }
  | { kind: 'horizontal-row'; items: ResolvedItem[] }
  | { kind: 'portrait-pair'; items: [ResolvedItem, ResolvedItem] }
  | { kind: 'single'; item: ResolvedItem }

function buildCollageRows(items: ResolvedItem[]): CollageRow[] {
  const portraits = items.filter((item) => item.ratio < 0.88)
  const horizontals = items.filter((item) => item.ratio >= 0.88)
  const rows: CollageRow[] = []

  let flip = false

  // 1. Pair each portrait with 2 stacked horizontal images so their heights match
  while (portraits.length >= 1 && horizontals.length >= 2) {
    const portrait = portraits.shift()!
    const top = horizontals.shift()!
    const bottom = horizontals.shift()!
    rows.push({
      kind: 'portrait-with-stack',
      portrait,
      top,
      bottom,
      portraitRight: flip,
    })
    flip = !flip
  }

  // 2. Pair remaining portraits two at a time
  while (portraits.length >= 2) {
    const a = portraits.shift()!
    const b = portraits.shift()!
    rows.push({ kind: 'portrait-pair', items: [a, b] })
  }

  // 3. If 1 portrait + 1 horizontal remain, put them together in a balanced 2-item row
  if (portraits.length === 1 && horizontals.length === 1) {
    rows.push({ kind: 'horizontal-row', items: [portraits.shift()!, horizontals.shift()!] })
  }

  // 4. Group remaining horizontals into balanced rows of 2 or 3 (avoiding orphan singles when >= 4)
  while (horizontals.length > 0) {
    if (horizontals.length === 4) {
      rows.push({ kind: 'horizontal-row', items: [horizontals.shift()!, horizontals.shift()!] })
      rows.push({ kind: 'horizontal-row', items: [horizontals.shift()!, horizontals.shift()!] })
    } else if (horizontals.length >= 3) {
      rows.push({
        kind: 'horizontal-row',
        items: [horizontals.shift()!, horizontals.shift()!, horizontals.shift()!],
      })
    } else if (horizontals.length === 2) {
      rows.push({ kind: 'horizontal-row', items: [horizontals.shift()!, horizontals.shift()!] })
    } else {
      rows.push({ kind: 'single', item: horizontals.shift()! })
    }
  }

  // 5. Any single leftover portrait
  if (portraits.length === 1) {
    rows.push({ kind: 'single', item: portraits.shift()! })
  }

  return rows
}

// ─── Masonry Column Distribution ──────────────────────────────────────────────
// Greedily places each image in the shortest column based on inverse aspect ratio
// (height/width) so brick columns stay balanced regardless of image dimensions.

function distributeMasonryColumns(items: ResolvedItem[], colCount: number): ResolvedItem[][] {
  const cols: ResolvedItem[][] = Array.from({ length: colCount }, () => [])
  const heights = new Array<number>(colCount).fill(0)

  for (const item of items) {
    let shortestIdx = 0
    for (let i = 1; i < colCount; i++) {
      if (heights[i]! < heights[shortestIdx]!) {
        shortestIdx = i
      }
    }
    cols[shortestIdx]!.push(item)
    heights[shortestIdx]! += 1 / Math.max(item.ratio, 0.35)
  }

  return cols
}

// ─── Horizontal Brick (Justified Rows) ────────────────────────────────────────
// Groups images into horizontal rows where every image in a row shares the same
// height and takes width proportional to its natural aspect ratio, creating a
// staggered horizontal brick pattern with zero awkward cropping.

function buildHorizontalBrickRows(items: ResolvedItem[], targetPerRow: number): ResolvedItem[][] {
  if (items.length === 0) return []
  const targetRatio = Math.max(targetPerRow, 2) * 1.25
  const rows: ResolvedItem[][] = []
  let current: ResolvedItem[] = []
  let currentRatio = 0

  for (const item of items) {
    const safeRatio = Math.min(Math.max(item.ratio, 0.5), 2.5)
    current.push(item)
    currentRatio += safeRatio

    if (currentRatio >= targetRatio) {
      rows.push(current)
      current = []
      currentRatio = 0
    }
  }

  if (current.length > 0) {
    // Avoid a tiny 1-item orphan last row when the previous row can share an item
    if (current.length === 1 && rows.length > 0 && rows[rows.length - 1]!.length >= 3) {
      const prev = rows[rows.length - 1]!
      current.unshift(prev.pop()!)
    }
    rows.push(current)
  }

  return rows
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function ImageGalleryBlock({
  images,
  layout = 'grid',
  columns = '3',
  masonryOrientation = 'vertical',
  aspectRatio = '4/3',
  gap = 'md',
  paddingTop = 'md',
  paddingBottom = 'md',
  showBorder = false,
  className,
}: Props) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const isOpen = activeIndex !== null

  const resolved = useMemo<ResolvedItem[]>(() => {
    const out: ResolvedItem[] = []
    for (const item of images ?? []) {
      if (!item || typeof item !== 'object') continue
      let img: Media | null = null
      let caption: string | null | undefined = null

      if ('image' in item) {
        if (typeof item.image === 'object' && item.image !== null) {
          img = item.image
          caption = item.caption
        }
      } else {
        img = item as Media
        caption = (item as Media).alt ?? null
      }

      if (!img) continue
      const w = img.width ?? 16
      const h = img.height ?? 9
      out.push({
        image: img,
        caption,
        index: out.length,
        ratio: w / h,
      })
    }
    return out
  }, [images])

  const prev = useCallback(() => {
    setActiveIndex((i) => (i === null ? null : (i - 1 + resolved.length) % resolved.length))
  }, [resolved.length])

  const next = useCallback(() => {
    setActiveIndex((i) => (i === null ? null : (i + 1) % resolved.length))
  }, [resolved.length])

  const close = useCallback(() => setActiveIndex(null), [])

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', handler)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handler)
    }
  }, [isOpen, prev, next, close])

  const collageRows = useMemo(
    () => (layout === 'collage' ? buildCollageRows(resolved) : []),
    [layout, resolved],
  )

  const colCount = Math.min(Math.max(Number(columns || '3'), 2), 5)
  const isHorizontalMasonry = layout === 'masonry' && masonryOrientation === 'horizontal'

  const masonryCols = useMemo(
    () => (layout === 'masonry' && !isHorizontalMasonry ? distributeMasonryColumns(resolved, colCount) : []),
    [layout, isHorizontalMasonry, resolved, colCount],
  )

  const horizontalBrickRows = useMemo(
    () => (isHorizontalMasonry ? buildHorizontalBrickRows(resolved, colCount) : []),
    [isHorizontalMasonry, resolved, colCount],
  )

  if (resolved.length === 0) return null

  const gapClass = GAP_CLASS[gap || 'md'] ?? 'gap-3'
  const paddingClass = cn(
    PADDING_TOP_CLASS[paddingTop || 'md'] ?? 'pt-6',
    PADDING_BOTTOM_CLASS[paddingBottom || 'md'] ?? 'pb-6',
  )
  const active = activeIndex !== null ? resolved[activeIndex] : null

  const renderTile = (
    item: ResolvedItem,
    tileClassName: string,
    sizes: string,
    tileStyle?: React.CSSProperties,
    onClickOverride?: () => void,
  ) => (
    <button
      key={item.index}
      type="button"
      onClick={onClickOverride ?? (() => setActiveIndex(item.index))}
      className={cn(
        'relative block w-full overflow-hidden rounded-xl cursor-zoom-in group p-0 border-0',
        showBorder && 'ring-1 ring-border',
        tileClassName,
      )}
      style={tileStyle}
      aria-label={item.caption ?? `Image ${item.index + 1}`}
    >
      <NextImage
        src={item.image.url ?? ''}
        alt={item.image.alt ?? item.caption ?? ''}
        fill
        sizes={sizes}
        draggable={false}
        className="!m-0 !p-0 object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300" />
    </button>
  )

  return (
    <div className={cn('not-prose w-full', paddingClass, className)}>
      {/* ── Mode 1: Perfect Grid ──────────────────────────────────────── */}
      {(!layout || layout === 'grid') && (
        <div
          className={cn(
            'grid w-full',
            GRID_COLS_CLASS[columns || '3'] ?? GRID_COLS_CLASS['3'],
            gapClass,
          )}
        >
          {resolved.map((item) =>
            renderTile(
              item,
              ASPECT_CLASS[aspectRatio || '4/3'] ?? 'aspect-[4/3]',
              `(max-width: 768px) 50vw, ${Math.round(100 / colCount)}vw`,
            ),
          )}
        </div>
      )}

      {/* ── Mode 2: Brick / Masonry (Vertical Columns or Horizontal Rows) ── */}
      {layout === 'masonry' && !isHorizontalMasonry && (
        <div
          className={cn('grid w-full items-start', gapClass)}
          style={{
            gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`,
          }}
        >
          {masonryCols.map((col, colIdx) => (
            <div key={colIdx} className={cn('flex flex-col', gapClass)}>
              {col.map((item) =>
                renderTile(
                  item,
                  '',
                  `(max-width: 768px) 50vw, ${Math.round(100 / colCount)}vw`,
                  { aspectRatio: `${item.image.width ?? 4} / ${item.image.height ?? 3}` },
                ),
              )}
            </div>
          ))}
        </div>
      )}

      {isHorizontalMasonry && (
        <div className={cn('flex flex-col w-full', gapClass)}>
          {horizontalBrickRows.map((row, rowIdx) => {
            const totalRatio = row.reduce((sum, it) => sum + Math.max(it.ratio, 0.5), 0)
            return (
              <div key={rowIdx} className={cn('flex w-full', gapClass)}>
                {row.map((item) => {
                  const safeRatio = Math.max(item.ratio, 0.5)
                  return renderTile(
                    item,
                    'min-w-0',
                    `${Math.round((safeRatio / totalRatio) * 100)}vw`,
                    {
                      flex: `${safeRatio} 1 0%`,
                      aspectRatio: `${item.image.width ?? 4} / ${item.image.height ?? 3}`,
                      maxHeight: row.length === 1 ? '480px' : undefined,
                    },
                  )
                })}
              </div>
            )
          })}
        </div>
      )}

      {/* ── Mode 3: Smart Collage (Auto-Fit) ──────────────────────────── */}
      {layout === 'collage' && (
        <div className={cn('flex flex-col w-full', gapClass)}>
          {collageRows.map((row, rowIdx) => {
            if (row.kind === 'portrait-with-stack') {
              const portraitEl = renderTile(
                row.portrait,
                'h-full min-h-[280px] sm:min-h-[380px]',
                '(max-width: 640px) 100vw, 45vw',
              )
              const stackEl = (
                <div className={cn('grid grid-rows-2 h-full', gapClass)}>
                  {renderTile(row.top, 'aspect-[16/10] sm:aspect-auto sm:h-full', '(max-width: 640px) 100vw, 55vw')}
                  {renderTile(row.bottom, 'aspect-[16/10] sm:aspect-auto sm:h-full', '(max-width: 640px) 100vw, 55vw')}
                </div>
              )
              return (
                <div
                  key={rowIdx}
                  className={cn(
                    'grid grid-cols-1 sm:grid-cols-12 sm:h-[420px] md:h-[480px]',
                    gapClass,
                  )}
                >
                  {row.portraitRight ? (
                    <>
                      <div className="sm:col-span-7 h-full">{stackEl}</div>
                      <div className="sm:col-span-5 h-full">{portraitEl}</div>
                    </>
                  ) : (
                    <>
                      <div className="sm:col-span-5 h-full">{portraitEl}</div>
                      <div className="sm:col-span-7 h-full">{stackEl}</div>
                    </>
                  )}
                </div>
              )
            }

            if (row.kind === 'portrait-pair') {
              return (
                <div key={rowIdx} className={cn('grid grid-cols-2', gapClass)}>
                  {row.items.map((item) =>
                    renderTile(item, 'aspect-[3/4]', '(max-width: 640px) 50vw, 50vw'),
                  )}
                </div>
              )
            }

            if (row.kind === 'horizontal-row') {
              const totalRatio = row.items.reduce((sum, it) => sum + it.ratio, 0)
              return (
                <div
                  key={rowIdx}
                  className={cn('flex flex-col sm:flex-row w-full', gapClass)}
                >
                  {row.items.map((item) =>
                    renderTile(
                      item,
                      'aspect-[4/3] sm:aspect-auto sm:h-[260px] md:h-[300px]',
                      `${Math.round((item.ratio / totalRatio) * 100)}vw`,
                      { flex: `${item.ratio} 1 0%` },
                    ),
                  )}
                </div>
              )
            }

            return (
              <div key={rowIdx} className="w-full">
                {renderTile(
                  row.item,
                  '',
                  '100vw',
                  {
                    aspectRatio: `${row.item.image.width ?? 16} / ${row.item.image.height ?? 9}`,
                    maxHeight: '520px',
                  },
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* ── Mode 4: Lateral Carousel ──────────────────────────────────── */}
      {layout === 'carousel' && (
        <LateralCarousel
          gap={gap}
          onSlideClick={(idx) => setActiveIndex(idx)}
          slides={resolved.map((item) => ({
            index: item.index,
            caption: item.caption,
            render: (handleClick) =>
              renderTile(
                item,
                cn(ASPECT_CLASS[aspectRatio || '4/3'] ?? 'aspect-[4/3]', 'cursor-grab active:cursor-grabbing'),
                '(max-width: 640px) 82vw, (max-width: 1024px) 50vw, 38vw',
                undefined,
                handleClick,
              ),
          }))}
        />
      )}

      {/* ── Fullscreen Lightbox (portaled to body above header z-index) ── */}
      {isOpen &&
        active &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/92 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={active.caption ?? `Image ${(activeIndex ?? 0) + 1} of ${resolved.length}`}
            onClick={close}
          >
            {/* Counter — top center of viewport */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white/80 text-sm tabular-nums z-20 bg-black/50 px-3.5 py-1 rounded-full">
              {(activeIndex ?? 0) + 1} / {resolved.length}
            </div>

            {/* Close — top-right corner of the entire viewport */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                close()
              }}
              className="absolute top-4 right-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              className="relative flex flex-col items-center max-w-[90vw] max-h-[85vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Main image */}
              <div className="relative w-[85vw] h-[76vh] sm:w-[80vw]">
                <NextImage
                  src={active.image.url ?? ''}
                  alt={active.image.alt ?? active.caption ?? ''}
                  fill
                  sizes="85vw"
                  className="object-contain"
                  priority
                />
              </div>

              {/* Caption */}
              {active.caption && (
                <p className="mt-3 text-white/80 text-sm text-center max-w-lg px-4">
                  {active.caption}
                </p>
              )}
            </div>

            {/* Prev / Next */}
            {resolved.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    prev()
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 cursor-pointer rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    next()
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 cursor-pointer rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            {/* Thumbnail strip */}
            {resolved.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 max-w-[80vw] overflow-x-auto px-3 py-1.5">
                {resolved.map((item) => (
                  <button
                    key={item.index}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setActiveIndex(item.index)
                    }}
                    className={cn(
                      'relative flex-shrink-0 w-12 h-8 cursor-pointer rounded overflow-hidden transition-all duration-200 border-0 p-0',
                      item.index === activeIndex
                        ? 'ring-2 ring-white opacity-100'
                        : 'opacity-50 hover:opacity-80',
                    )}
                    aria-label={`Go to image ${item.index + 1}`}
                  >
                    <NextImage
                      src={item.image.url ?? ''}
                      alt=""
                      fill
                      sizes="48px"
                      className="!m-0 !p-0 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  )
}
