import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'

import { cn } from '@/utilities/ui'
import '../(frontend)/globals.css'

/**
 * Bare document-only root layout for /cv/doc/[slug] and /apply/doc/[slug].
 * Intentionally omits the site Header, Footer, and AdminBar so Payload Live Preview
 * and PDF exports render ONLY the CV document.
 */
export default function CvDocRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      className={cn(GeistSans.variable, GeistMono.variable)}
      lang="en"
      data-theme="light"
      suppressHydrationWarning
    >
      <body className="bg-[#2C2C2C] text-neutral-100 m-0 p-0 print:bg-white print:text-neutral-900">
        {children}
      </body>
    </html>
  )
}
