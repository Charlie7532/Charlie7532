'use client'

import React, { useCallback, useEffect, useState } from 'react'
import type { UploadFieldClientProps } from 'payload'
import {
  UploadField,
  useDocumentDrawer,
  useField,
  useListDrawer,
} from '@payloadcms/ui'
import { ImagePlus, Pencil, X } from 'lucide-react'

type MediaDoc = {
  alt?: string | null
  filename?: string | null
  id: number | string
  mimeType?: string | null
  url?: string | null
  variants?: {
    large?: { url?: string | null }
    medium?: { url?: string | null }
    small?: { url?: string | null }
  }
}

/**
 * Custom upload field component for MediaBlock.
 * - When empty: renders Payload's native UploadField (Create New / Choose / Paste).
 * - When populated with an image: renders the full image inline without the filename card,
 *   with intuitive floating action buttons to Replace, Edit, or Remove the image.
 */
export const InlineMediaUploadField: React.FC<UploadFieldClientProps> = (props) => {
  const { path } = props
  const { value, setValue } = useField<number | string | MediaDoc | null>({ path })
  const [mediaDoc, setMediaDoc] = useState<MediaDoc | null>(null)
  const [hovered, setHovered] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const mediaId: number | null =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && !Number.isNaN(Number(value))
        ? Number(value)
        : value && typeof value === 'object' && 'id' in value
          ? Number(value.id)
          : null

  const [ListDrawer, , { openDrawer: openListDrawer, closeDrawer: closeListDrawer }] =
    useListDrawer({
      collectionSlugs: ['media'],
    })

  const [DocumentDrawer, , { openDrawer: openDocDrawer }] = useDocumentDrawer({
    collectionSlug: 'media',
    id: mediaId ?? undefined,
  })

  useEffect(() => {
    if (!mediaId) {
      setMediaDoc(null)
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
  }, [mediaId, refreshKey])

  const handleSelect = useCallback(
    ({ doc }: { doc: { id?: number | string } }) => {
      if (doc?.id != null) {
        setValue(doc.id)
      }
      closeListDrawer()
    },
    [setValue, closeListDrawer],
  )

  const handleDocSave = useCallback(() => {
    setRefreshKey((k) => k + 1)
  }, [])

  const imageUrl =
    mediaDoc?.variants?.large?.url ||
    mediaDoc?.variants?.medium?.url ||
    mediaDoc?.variants?.small?.url ||
    mediaDoc?.url ||
    null

  const isImage = Boolean(
    imageUrl && (!mediaDoc?.mimeType || mediaDoc.mimeType.startsWith('image/')),
  )

  // Fall back to Payload's native UploadField when empty or for non-image files (e.g. PDF/video)
  if (!mediaId || !isImage || !imageUrl) {
    return <UploadField {...props} />
  }

  return (
    <>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: 'relative',
          width: '100%',
          borderRadius: '8px',
          overflow: 'hidden',
          border: '1px solid var(--color-border)',
          background: 'var(--color-bg-secondary, var(--color-bg))',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt={mediaDoc?.alt || mediaDoc?.filename || 'Selected media'}
          src={imageUrl}
          style={{
            display: 'block',
            width: '100%',
            height: 'auto',
          }}
        />

        {/* Floating action toolbar */}
        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px',
            borderRadius: '8px',
            background: 'rgba(15, 15, 18, 0.78)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            opacity: hovered ? 1 : 0.85,
            transition: 'opacity 0.15s ease',
          }}
        >
          <button
            type="button"
            onClick={() => openListDrawer()}
            title="Change image"
            aria-label="Change image"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 9px',
              borderRadius: '6px',
              border: 'none',
              background: 'rgba(255, 255, 255, 0.1)',
              color: '#fff',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <ImagePlus size={14} />
            <span>Change</span>
          </button>

          <button
            type="button"
            onClick={() => openDocDrawer()}
            title="Edit image details"
            aria-label="Edit image details"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '5px 7px',
              borderRadius: '6px',
              border: 'none',
              background: 'rgba(255, 255, 255, 0.1)',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            <Pencil size={14} />
          </button>

          <button
            type="button"
            onClick={() => setValue(null)}
            title="Remove image"
            aria-label="Remove image"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '5px 7px',
              borderRadius: '6px',
              border: 'none',
              background: 'rgba(220, 38, 38, 0.75)',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <ListDrawer onSelect={handleSelect} />
      <DocumentDrawer onSave={handleDocSave} />
    </>
  )
}

export default InlineMediaUploadField
