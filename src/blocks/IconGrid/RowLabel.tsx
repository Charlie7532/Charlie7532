'use client'

import React from 'react'
import { type RowLabelProps, useRowLabel } from '@payloadcms/ui'

type IconGridRowData = {
  title?: string | null
  icon?: string | null
}

export const RowLabel: React.FC<RowLabelProps> = () => {
  const { data, rowNumber } = useRowLabel<IconGridRowData>()

  const title = data?.title?.trim()
  const label = title
    ? title
    : `Item ${rowNumber !== undefined ? rowNumber + 1 : ''}`

  return <div>{label}</div>
}
