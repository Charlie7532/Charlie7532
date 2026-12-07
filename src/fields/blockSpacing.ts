import type { Field } from 'payload'
import { cn } from '@/utilities/ui'

export type BlockPaddingSize = 'none' | 'sm' | 'md' | 'lg' | 'xl'

export const paddingOptions: Array<{ label: string; value: BlockPaddingSize }> = [
  { label: 'None (0px)', value: 'none' },
  { label: 'Small (12px)', value: 'sm' },
  { label: 'Medium (24px)', value: 'md' },
  { label: 'Large (40px)', value: 'lg' },
  { label: 'Extra Large (64px)', value: 'xl' },
]

export const PADDING_TOP_CLASS: Record<BlockPaddingSize, string> = {
  none: 'pt-0',
  sm: 'pt-3',
  md: 'pt-6',
  lg: 'pt-10',
  xl: 'pt-16',
}

export const PADDING_BOTTOM_CLASS: Record<BlockPaddingSize, string> = {
  none: 'pb-0',
  sm: 'pb-3',
  md: 'pb-6',
  lg: 'pb-10',
  xl: 'pb-16',
}

export function getBlockPaddingClass(
  paddingTop?: BlockPaddingSize | null,
  paddingBottom?: BlockPaddingSize | null,
  defaultSize: BlockPaddingSize = 'md',
): string {
  return cn(
    PADDING_TOP_CLASS[paddingTop || defaultSize] ?? PADDING_TOP_CLASS[defaultSize],
    PADDING_BOTTOM_CLASS[paddingBottom || defaultSize] ?? PADDING_BOTTOM_CLASS[defaultSize],
  )
}

export function createBlockPaddingRow(
  defaultTop: BlockPaddingSize = 'md',
  defaultBottom: BlockPaddingSize = 'md',
): Field {
  return {
    type: 'row',
    fields: [
      {
        name: 'paddingTop',
        type: 'select',
        label: 'Padding Top',
        defaultValue: defaultTop,
        options: paddingOptions,
        admin: { width: '50%' },
      },
      {
        name: 'paddingBottom',
        type: 'select',
        label: 'Padding Bottom',
        defaultValue: defaultBottom,
        options: paddingOptions,
        admin: { width: '50%' },
      },
    ],
  }
}
