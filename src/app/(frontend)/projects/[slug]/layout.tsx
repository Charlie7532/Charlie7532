import React from 'react'
import { ProjectDetailShell } from '@/components/DetailShell/ProjectDetailShell'

export default function ProjectSlugLayout({ children }: { children: React.ReactNode }) {
  return <ProjectDetailShell>{children}</ProjectDetailShell>
}
