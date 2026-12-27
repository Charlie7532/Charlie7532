import React from 'react'
import { PostDetailShell } from '@/components/DetailShell/PostDetailShell'

export default function PostSlugLayout({ children }: { children: React.ReactNode }) {
  return <PostDetailShell>{children}</PostDetailShell>
}
