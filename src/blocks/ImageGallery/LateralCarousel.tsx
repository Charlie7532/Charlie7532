'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utilities/ui'
import { useLocale } from '@/providers/Locale'

export type CarouselSlide = {
  index: number
  caption?: string | null
  render: (onClick: () => void) => React.ReactNode
}

interface LateralCarouselProps {
  slides: CarouselSlide[]
  gap?: 'none' | 'sm' | 'md' | 'lg' | null
  onSlideClick: (index: number) => void
}

// Embla uses padding on slides + matching negative margin on the track so snap math stays exact
const TRACK_MARGIN_CLASS: Record<string, string> = {
  none: 'ml-0',
  sm: '-ml-1.5',
  md: '-ml-3',
  lg: '-ml-5',
}

const SLIDE_PADDING_CLASS: Record<string, string> = {
  none: 'pl-0',
  sm: 'pl-1.5',
  md: 'pl-3',
  lg: 'pl-5',
}

/**
 * Draggable & touch-swipeable horizontal carousel powered by Embla Carousel.
 * Supports mouse drag on desktop, touch swipe on mobile, Prev/Next controls,
 * snap indicator dots, and click-to-lightbox without triggering clicks during drags.
 */
export const LateralCarousel: React.FC<LateralCarouselProps> = ({
  slides,
  gap = 'md',
  onSlideClick,
}) => {
  const { locale } = useLocale()
  const isEs = locale === 'es'

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    dragFree: true,
    containScroll: 'trimSnaps',
  })

  const prevBtnRef = useRef<HTMLButtonElement>(null)
  const nextBtnRef = useRef<HTMLButtonElement>(null)
  const settledIndexRef = useRef(0)
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null)
  const didDragRef = useRef(false)

  const [selectedSnap, setSelectedSnap] = useState(0)
  const [snapCount, setSnapCount] = useState(slides.length)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(slides.length > 1)
  const [statusMessage, setStatusMessage] = useState('')

  const total = slides.length
  const trackMargin = TRACK_MARGIN_CLASS[gap || 'md'] ?? '-ml-3'
  const slidePadding = SLIDE_PADDING_CLASS[gap || 'md'] ?? 'pl-3'

  const labels = isEs
    ? {
        region: 'Carrusel de imágenes',
        slidesGroup: 'Diapositivas',
        previous: 'Diapositiva anterior',
        next: 'Siguiente diapositiva',
        chooseSlide: 'Elegir diapositiva',
        slideOf: (n: number, t: number) => `${n} de ${t}`,
        goToSlide: (n: number) => `Ir a la posición ${n}`,
      }
    : {
        region: 'Image gallery carousel',
        slidesGroup: 'Slides',
        previous: 'Previous slide',
        next: 'Next slide',
        chooseSlide: 'Choose a slide',
        slideOf: (n: number, t: number) => `${n} of ${t}`,
        goToSlide: (n: number) => `Go to slide ${n}`,
      }

  const syncFromEmbla = useCallback(
    (announce: boolean) => {
      if (!emblaApi) return
      const nextCanPrev = emblaApi.canScrollPrev()
      const nextCanNext = emblaApi.canScrollNext()
      const current = emblaApi.selectedScrollSnap()
      const count = emblaApi.scrollSnapList().length

      // Redirect focus if the currently focused button is about to become disabled
      if (!nextCanPrev && document.activeElement === prevBtnRef.current && nextCanNext) {
        nextBtnRef.current?.focus()
      } else if (!nextCanNext && document.activeElement === nextBtnRef.current && nextCanPrev) {
        prevBtnRef.current?.focus()
      }

      setCanPrev(nextCanPrev)
      setCanNext(nextCanNext)
      setSelectedSnap(current)
      setSnapCount(count)

      if (announce && current !== settledIndexRef.current) {
        settledIndexRef.current = current
        setStatusMessage(
          isEs
            ? `Diapositiva ${current + 1} de ${count}`
            : `Slide ${current + 1} of ${count}`,
        )
      }
    },
    [emblaApi, isEs],
  )

  useEffect(() => {
    if (!emblaApi) return

    syncFromEmbla(false)
    const onSelect = () => syncFromEmbla(true)
    const onReInit = () => syncFromEmbla(false)

    emblaApi.on('select', onSelect)
    emblaApi.on('reInit', onReInit)

    return () => {
      emblaApi.off('select', onSelect)
      emblaApi.off('reInit', onReInit)
    }
  }, [emblaApi, syncFromEmbla])

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    pointerStartRef.current = { x: e.clientX, y: e.clientY }
    didDragRef.current = false
  }, [])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!pointerStartRef.current) return
    const dx = Math.abs(e.clientX - pointerStartRef.current.x)
    const dy = Math.abs(e.clientY - pointerStartRef.current.y)
    if (dx > 6 || dy > 6) {
      didDragRef.current = true
    }
  }, [])

  const handleTileClick = useCallback(
    (index: number) => {
      // Ignore click if the user just finished dragging the carousel
      if (didDragRef.current) {
        didDragRef.current = false
        return
      }
      onSlideClick(index)
    },
    [onSlideClick],
  )

  return (
    <section
      className="relative w-full"
      aria-roledescription="carousel"
      aria-label={labels.region}
    >
      {/* Previous / Next controls — before track in DOM order */}
      {total > 1 && (canPrev || canNext) && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 items-center justify-between px-1 sm:px-2">
          <button
            ref={prevBtnRef}
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            disabled={!canPrev}
            aria-label={labels.previous}
            className={cn(
              'pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition-all duration-200 touch-manipulation',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-1',
              canPrev
                ? 'cursor-pointer opacity-90 hover:bg-black/65 hover:opacity-100'
                : 'cursor-not-allowed opacity-0 pointer-events-none',
            )}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            ref={nextBtnRef}
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            disabled={!canNext}
            aria-label={labels.next}
            className={cn(
              'pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition-all duration-200 touch-manipulation',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-1',
              canNext
                ? 'cursor-pointer opacity-90 hover:bg-black/65 hover:opacity-100'
                : 'cursor-not-allowed opacity-0 pointer-events-none',
            )}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Embla viewport — draggable with mouse on desktop & swipeable on mobile */}
      <div
        ref={emblaRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        className="overflow-hidden py-2 cursor-grab active:cursor-grabbing select-none"
        role="group"
        aria-label={labels.slidesGroup}
      >
        <div className={cn('flex', trackMargin)}>
          {slides.map((slide, i) => (
            <div
              key={slide.index}
              role="group"
              aria-roledescription="slide"
              aria-label={labels.slideOf(i + 1, total)}
              className={cn(
                'min-w-0 shrink-0 grow-0 basis-[82%] sm:basis-[62%] md:basis-[46%] lg:basis-[38%]',
                slidePadding,
              )}
            >
              {slide.render(() => handleTileClick(slide.index))}
            </div>
          ))}
        </div>
      </div>

      {/* Visually hidden live status region */}
      <p className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </p>

      {/* Snap markers (>= 24x24px target size, width + contrast active state) */}
      {snapCount > 1 && (
        <nav
          aria-label={labels.chooseSlide}
          className="mt-4 flex flex-wrap items-center justify-center gap-1"
        >
          {Array.from({ length: snapCount }, (_, i) => {
            const isActive = i === selectedSnap
            return (
              <button
                key={i}
                type="button"
                onClick={() => emblaApi?.scrollTo(i)}
                aria-label={labels.goToSlide(i + 1)}
                aria-current={isActive ? 'true' : undefined}
                className="flex min-h-[24px] min-w-[24px] cursor-pointer items-center justify-center rounded-full p-1.5 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'block h-2 rounded-full transition-all duration-200',
                    isActive
                      ? 'w-6 bg-foreground'
                      : 'w-2 bg-muted-foreground/40 hover:bg-muted-foreground/70',
                  )}
                />
              </button>
            )
          })}
        </nav>
      )}
    </section>
  )
}
