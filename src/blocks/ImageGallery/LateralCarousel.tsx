'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utilities/ui'
import { useLocale } from '@/providers/Locale'

export type CarouselSlide = {
  index: number
  caption?: string | null
  render: () => React.ReactNode
}

interface LateralCarouselProps {
  slides: CarouselSlide[]
  gapClass: string
}

/**
 * Accessible horizontal scroll-snap carousel for ImageGallery.
 * Built on native horizontal scrolling + CSS scroll snap (`overscroll-behavior-x: contain`)
 * with Previous/Next buttons, slide markers, and a polite live status region.
 */
export const LateralCarousel: React.FC<LateralCarouselProps> = ({ slides, gapClass }) => {
  const { locale } = useLocale()
  const isEs = locale === 'es'

  const trackRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<(HTMLDivElement | null)[]>([])
  const prevBtnRef = useRef<HTMLButtonElement>(null)
  const nextBtnRef = useRef<HTMLButtonElement>(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(slides.length > 1)
  const [statusMessage, setStatusMessage] = useState('')

  const settledIndexRef = useRef(0)
  const pendingTargetRef = useRef<number | null>(null)
  const pendingFromScrollLeftRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const total = slides.length

  const labels = isEs
    ? {
        region: 'Carrusel de imágenes',
        slidesGroup: 'Diapositivas',
        previous: 'Diapositiva anterior',
        next: 'Siguiente diapositiva',
        chooseSlide: 'Elegir diapositiva',
        slideOf: (n: number, t: number) => `${n} de ${t}`,
        goToSlide: (n: number) => `Ir a la diapositiva ${n}`,
        announced: (n: number, t: number) => `Diapositiva ${n} de ${t}`,
      }
    : {
        region: 'Image gallery carousel',
        slidesGroup: 'Slides',
        previous: 'Previous slide',
        next: 'Next slide',
        chooseSlide: 'Choose a slide',
        slideOf: (n: number, t: number) => `${n} of ${t}`,
        goToSlide: (n: number) => `Go to slide ${n}`,
        announced: (n: number, t: number) => `Slide ${n} of ${t}`,
      }

  const getNearestIndex = useCallback((): number => {
    const track = trackRef.current
    if (!track || total === 0) return 0

    // If scrolled right to the end, snap active index to the last slide
    const maxScroll = track.scrollWidth - track.clientWidth
    if (maxScroll > 0 && track.scrollLeft >= maxScroll - 2) {
      return total - 1
    }

    const trackRect = track.getBoundingClientRect()
    let nearest = 0
    let minDist = Infinity

    for (let i = 0; i < total; i++) {
      const el = slideRefs.current[i]
      if (!el) continue
      const rect = el.getBoundingClientRect()
      const dist = Math.abs(rect.left - trackRect.left)
      if (dist < minDist) {
        minDist = dist
        nearest = i
      }
    }

    return nearest
  }, [total])

  const syncEdgeButtons = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const maxScroll = Math.max(track.scrollWidth - track.clientWidth, 0)
    const nextCanPrev = track.scrollLeft > 2
    const nextCanNext = maxScroll > 2 && track.scrollLeft < maxScroll - 2

    // Redirect focus if the currently focused button is about to become disabled
    if (!nextCanPrev && document.activeElement === prevBtnRef.current && nextCanNext) {
      nextBtnRef.current?.focus()
    } else if (!nextCanNext && document.activeElement === nextBtnRef.current && nextCanPrev) {
      prevBtnRef.current?.focus()
    }

    setCanPrev(nextCanPrev)
    setCanNext(nextCanNext)
  }, [])

  const scrollToSlide = useCallback(
    (targetIndex: number) => {
      const track = trackRef.current
      const clamped = Math.max(0, Math.min(targetIndex, total - 1))
      const slideEl = slideRefs.current[clamped]
      if (!track || !slideEl) return

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const trackRect = track.getBoundingClientRect()
      const slideRect = slideEl.getBoundingClientRect()
      const delta = slideRect.left - trackRect.left

      pendingTargetRef.current = clamped
      pendingFromScrollLeftRef.current = track.scrollLeft
      setActiveIndex(clamped)

      if (Math.abs(delta) < 1) {
        pendingTargetRef.current = null
        pendingFromScrollLeftRef.current = null
        syncEdgeButtons()
        return
      }

      track.scrollBy({
        left: delta,
        behavior: prefersReduced ? 'auto' : 'smooth',
      })
    },
    [total, syncEdgeButtons],
  )

  const handleStep = useCallback(
    (direction: -1 | 1) => {
      const base = pendingTargetRef.current ?? getNearestIndex()
      scrollToSlide(base + direction)
    },
    [getNearestIndex, scrollToSlide],
  )

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    // Initial edge button sync (keep status region silent on initial load)
    syncEdgeButtons()

    const handleSettled = () => {
      // Ignore stale settle at the exact position a scripted scroll just departed from
      if (
        pendingTargetRef.current !== null &&
        pendingFromScrollLeftRef.current !== null &&
        Math.abs(track.scrollLeft - pendingFromScrollLeftRef.current) < 1
      ) {
        return
      }

      const settled = pendingTargetRef.current ?? getNearestIndex()
      pendingTargetRef.current = null
      pendingFromScrollLeftRef.current = null

      setActiveIndex(settled)
      syncEdgeButtons()

      if (settled !== settledIndexRef.current) {
        settledIndexRef.current = settled
        setStatusMessage(
          isEs
            ? `Diapositiva ${settled + 1} de ${total}`
            : `Slide ${settled + 1} of ${total}`,
        )
      }
    }

    const supportsScrollEnd = 'onscrollend' in window

    const handleScroll = () => {
      if (!supportsScrollEnd) {
        if (settleTimerRef.current) clearTimeout(settleTimerRef.current)
        settleTimerRef.current = setTimeout(handleSettled, 140)
      }

      // Skip live marker updates during scripted smooth scroll to avoid stutter
      if (pendingTargetRef.current !== null) return

      if (rafRef.current !== null) return
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null
        const nearest = getNearestIndex()
        setActiveIndex((prev) => (prev === nearest ? prev : nearest))
        syncEdgeButtons()
      })
    }

    const handleResize = () => syncEdgeButtons()

    track.addEventListener('scroll', handleScroll, { passive: true })
    if (supportsScrollEnd) {
      track.addEventListener('scrollend', handleSettled)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      track.removeEventListener('scroll', handleScroll)
      if (supportsScrollEnd) {
        track.removeEventListener('scrollend', handleSettled)
      }
      window.removeEventListener('resize', handleResize)
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current)
    }
  }, [getNearestIndex, syncEdgeButtons, total, isEs])

  return (
    <section
      className="relative w-full"
      aria-roledescription="carousel"
      aria-label={labels.region}
    >
      {/* Previous / Next controls — before track in DOM order */}
      {total > 1 && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 items-center justify-between px-1 sm:px-2">
          <button
            ref={prevBtnRef}
            type="button"
            onClick={() => handleStep(-1)}
            disabled={!canPrev}
            aria-label={labels.previous}
            className={cn(
              'pointer-events-auto neu-raised flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-all duration-200 touch-manipulation',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2',
              canPrev
                ? 'cursor-pointer opacity-95 hover:opacity-100'
                : 'cursor-not-allowed opacity-30',
            )}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            ref={nextBtnRef}
            type="button"
            onClick={() => handleStep(1)}
            disabled={!canNext}
            aria-label={labels.next}
            className={cn(
              'pointer-events-auto neu-raised flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-all duration-200 touch-manipulation',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2',
              canNext
                ? 'cursor-pointer opacity-95 hover:opacity-100'
                : 'cursor-not-allowed opacity-30',
            )}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Horizontally scrollable snap track */}
      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label={labels.slidesGroup}
        className={cn(
          'flex overflow-x-auto snap-x snap-mandatory overscroll-x-contain touch-manipulation motion-safe:scroll-smooth',
          'py-2 scrollbar-hide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:rounded-xl',
          gapClass,
        )}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {slides.map((slide, i) => (
          <div
            key={slide.index}
            ref={(el) => {
              slideRefs.current[i] = el
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={labels.slideOf(i + 1, total)}
            className="w-[82%] shrink-0 snap-start sm:w-[62%] md:w-[46%] lg:w-[38%]"
          >
            {slide.render()}
          </div>
        ))}
      </div>

      {/* Visually hidden live status region */}
      <p className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </p>

      {/* Slide markers (>= 24x24px target size, width + contrast active state) */}
      {total > 1 && (
        <nav
          aria-label={labels.chooseSlide}
          className="mt-4 flex flex-wrap items-center justify-center gap-1"
        >
          {slides.map((slide, i) => {
            const isActive = i === activeIndex
            return (
              <button
                key={slide.index}
                type="button"
                onClick={() => scrollToSlide(i)}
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
