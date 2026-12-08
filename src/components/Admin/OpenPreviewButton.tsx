'use client'

import React, { useCallback, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { Button, Tooltip, useLivePreviewContext } from '@payloadcms/ui'

/**
 * Simple one-click "Open preview" button (Payload 3 style) that opens the
 * full preview URL in a new tab.
 */
export const OpenPreviewButton: React.FC = () => {
  const { previewURL } = useLivePreviewContext()
  const [hovered, setHovered] = useState(false)

  const handleOpen = useCallback(() => {
    if (!previewURL) return
    try {
      const absoluteUrl = new URL(previewURL, window.location.origin).toString()
      window.open(absoluteUrl, '_blank', 'noopener,noreferrer')
    } catch {
      window.open(previewURL, '_blank', 'noopener,noreferrer')
    }
  }, [previewURL])

  if (!previewURL) {
    return null
  }

  return (
    <span
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      style={{ position: 'relative' }}
    >
      <Button
        aria-label="Open preview"
        buttonStyle="ghost"
        extraButtonProps={{ title: undefined }}
        icon={<ExternalLink size={17} strokeWidth={1.75} />}
        id="preview-open-button"
        onClick={handleOpen}
      />
      <Tooltip delay={0} id="preview-open-tooltip" show={hovered}>
        Open preview
      </Tooltip>
    </span>
  )
}

export default OpenPreviewButton
