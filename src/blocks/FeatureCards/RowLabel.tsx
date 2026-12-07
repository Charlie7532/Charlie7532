'use client'

import React from 'react'
import { type RowLabelProps, useRowLabel } from '@payloadcms/ui'

type FeatureCardRowData = {
  title?: string | null
}

export const RowLabel: React.FC<RowLabelProps> = () => {
  const { data, rowNumber } = useRowLabel<FeatureCardRowData>()

  const title = data?.title?.trim()
  const label = title
    ? title
    : `Card ${rowNumber !== undefined ? rowNumber + 1 : ''}`

  return <div>{label}</div>
}
