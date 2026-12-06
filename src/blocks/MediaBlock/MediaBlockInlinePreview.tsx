'use client'

import React, { useEffect, useState } from 'react'
import { useFormFields } from '@payloadcms/ui'

type Props = {
  path?: string
}

type MediaDoc = {
  alt?: string | null
  filename?: string | null
  mimeType?: string | null
  url?: string | null
  variants?: {
    medium?: { url?: string | null }
    small?: { url?: string | null }
    thumbnail?: { url?: string | null }
  }
}

/**
 * Renders a clean inline image preview inside the MediaBlock's default "Media" tab
 * whenever a media document is selected, so editing feels like inline content.
 */
export const MediaBlockInlinePreview: React.FC<Props> = ({ path }) => {
  // Derive sibling field paths from this UI field's path (e.g. "mediaPreview" -> "media")
  const basePath = path?.includes('.') ? path.slice(0, path.lastIndexOf('.') + 1) : ''

  const mediaValue = useFormFields(([fields]) => fields[`${basePath}media`]?.value)
  const alignment = useFormFields(
    ([fields]) => (fields[`${basePath}width.alignment`]?.value as string) || 'center',
  )
  const widthType = useFormFields(
    ([fields]) => (fields[`${basePath}width.type`]?.value as string) || 'max',
  )
  const aspectRatio = useFormFields(
    ([fields]) => (fields[`${basePath}aspectRatio`]?.value as string) || 'auto',
  )
  const showBorder = useFormFields(
    ([fields]) => fields[`${basePath}showBorder`]?.value as boolean | undefined,
  )

  const [mediaDoc, setMediaDoc] = useState<MediaDoc | null>(null)

  const mediaId =
    typeof mediaValue === 'number' || typeof mediaValue === 'string'
      ? mediaValue
      : mediaValue && typeof mediaValue === 'object' && 'id' in mediaValue
        ? (mediaValue as { id: number | string }).id
        : null

  useEffect(() => {
    if (!mediaId) {
      setMediaDoc(null)
      return
    }

    if (mediaValue && typeof mediaValue === 'object' && 'url' in mediaValue) {
      setMediaDoc(mediaValue as MediaDoc)
      return
    }

    let cancelled = false
    fetch(`/api/media/${mediaId}?depth=0`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((doc: MediaDoc | null) => {
        if (!cancelled) setMediaDoc(doc)
      })
      .catch(() => {
        if (!cancelled) setMediaDoc(null)
      })

    return () => {
      cancelled = true
    }
  }, [mediaId, mediaValue])

  const imageUrl =
    mediaDoc?.variants?.medium?.url ||
    mediaDoc?.variants?.small?.url ||
    mediaDoc?.url ||
    null

  if (!imageUrl || (mediaDoc?.mimeType && !mediaDoc.mimeType.startsWith('image/'))) {
    return null
  }

  const justifyContent =
    widthType === 'full'
      ? 'center'
      : alignment === 'left'
        ? 'flex-start'
        : alignment === 'right'
          ? 'flex-end'
          : 'center'

  return (
    <div
      style={{
        display: 'flex',
        justifyContent,
        marginTop: '0.5rem',
        width: '100%',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt={mediaDoc?.alt || mediaDoc?.filename || 'Media preview'}
        src={imageUrl}
        style={{
          maxHeight: '280px',
          maxWidth: widthType === 'full' ? '100%' : '85%',
          width: widthType === 'full' ? '100%' : 'auto',
          objectFit: aspectRatio !== 'auto' ? 'cover' : 'contain',
          aspectRatio: aspectRatio !== 'auto' ? aspectRatio : undefined,
          borderRadius: '8px',
          border: showBorder !== false ? '1px solid var(--color-border)' : 'none',
          display: 'block',
        }}
      />
    </div>
  )
}

export default MediaBlockInlinePreview
