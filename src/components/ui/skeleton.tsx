import * as React from 'react'
import { cn } from '@/utilities/ui'

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

/**
 * Server-safe skeleton placeholder block tuned for both light and dark
 * neumorphic surfaces. Respects `prefers-reduced-motion`.
 */
export const Skeleton: React.FC<SkeletonProps> = ({ className, ...props }) => (
  <div
    aria-hidden="true"
    className={cn(
      'rounded-xl bg-foreground/[0.08] dark:bg-foreground/[0.1] motion-safe:animate-pulse',
      className,
    )}
    {...props}
  />
)
