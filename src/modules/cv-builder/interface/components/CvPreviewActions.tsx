'use client'

import React, { useCallback, useState } from 'react'
import { Download, ExternalLink } from 'lucide-react'
import { Button, Tooltip, useLivePreviewContext } from '@payloadcms/ui'

/**
 * Document header actions for CVs and Job Applications:
 * 1. Open preview in a new tab
 * 2. Download PDF (prints directly from the live preview iframe when open,
 *    or opens the document preview with ?print=1 to trigger Save as PDF)
 */
export const CvPreviewActions: React.FC = () => {
  const { previewURL, iframeRef, isLivePreviewing } = useLivePreviewContext()
  const [hoveredOpen, setHoveredOpen] = useState(false)
  const [hoveredDownload, setHoveredDownload] = useState(false)

  const getAbsoluteUrl = useCallback(
    (options: { webView?: boolean; appendPrint?: boolean } = {}) => {
      if (!previewURL) return ''
      try {
        const parsed = new URL(previewURL, window.location.origin)
        const innerPath = parsed.searchParams.get('path')
        if (innerPath) {
          let nextPath = innerPath
          if (options.webView) {
            nextPath = nextPath.replace(/^\/(cv|apply)\/doc\//, '/$1/')
          }
          if (options.appendPrint) {
            const sep = nextPath.includes('?') ? '&' : '?'
            nextPath = `${nextPath}${sep}print=1`
          }
          parsed.searchParams.set('path', nextPath)
        } else if (options.appendPrint) {
          parsed.searchParams.set('print', '1')
        }
        return parsed.toString()
      } catch {
        return previewURL
      }
    },
    [previewURL],
  )

  const handleOpen = useCallback(() => {
    const url = getAbsoluteUrl({ webView: true })
    if (!url) return
    window.open(url, '_blank', 'noopener,noreferrer')
  }, [getAbsoluteUrl])

  const handleDownloadPdf = useCallback(() => {
    if (isLivePreviewing && iframeRef?.current?.contentWindow) {
      try {
        const iframeTitle = iframeRef.current.contentDocument?.title
        const previousParentTitle = document.title
        if (iframeTitle) {
          document.title = iframeTitle
        }
        iframeRef.current.contentWindow.focus()
        iframeRef.current.contentWindow.print()
        window.setTimeout(() => {
          document.title = previousParentTitle
        }, 1000)
        return
      } catch {
        // Fallback to opening in a new tab with auto-print
      }
    }

    const url = getAbsoluteUrl({ appendPrint: true })
    if (!url) return
    window.open(url, '_blank', 'noopener,noreferrer')
  }, [getAbsoluteUrl, iframeRef, isLivePreviewing])

  if (!previewURL) {
    return null
  }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
      <span
        onPointerEnter={() => setHoveredOpen(true)}
        onPointerLeave={() => setHoveredOpen(false)}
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
        <Tooltip delay={0} id="preview-open-tooltip" show={hoveredOpen}>
          Open preview
        </Tooltip>
      </span>

      <span
        onPointerEnter={() => setHoveredDownload(true)}
        onPointerLeave={() => setHoveredDownload(false)}
        style={{ position: 'relative' }}
      >
        <Button
          aria-label="Download PDF"
          buttonStyle="ghost"
          extraButtonProps={{ title: undefined }}
          icon={<Download size={17} strokeWidth={1.75} />}
          id="preview-download-pdf-button"
          onClick={handleDownloadPdf}
        />
        <Tooltip delay={0} id="preview-download-pdf-tooltip" show={hoveredDownload}>
          Download PDF
        </Tooltip>
      </span>
    </span>
  )
}

export default CvPreviewActions
