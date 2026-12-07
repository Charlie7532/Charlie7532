import type React from "react"
import type { Media } from "@/payload-types"
import { DefaultTypedEditorState } from "@payloadcms/richtext-lexical"
import { cn } from "@/utilities/ui"
import { getBlockPaddingClass, type BlockPaddingSize } from "@/fields/blockSpacing"

import { AnimatedTwoColumn } from './Component.client'

type TwoColumnTextImageProps = {
  richText: DefaultTypedEditorState
  media: number | Media
  imagePosition?: ("left" | "right") | null
  imageStyle?: ("cover" | "contain") | null
  paddingTop?: BlockPaddingSize | null
  paddingBottom?: BlockPaddingSize | null
  links?:
  | {
    type?: ("reference" | "custom") | null
    reference?: {
      relationTo: "pages"
      value: number | any
    } | null
    url?: string | null
    label: string
    appearance?: ("default" | "primary" | "secondary" | "outline" | "link") | null
    id?: string | null
  }[]
  | null
  id?: string | null
  blockName?: string | null
  blockType: "twoColumnTextImage"
}

export const TwoColumnTextImage: React.FC<TwoColumnTextImageProps> = ({
  paddingTop = 'md',
  paddingBottom = 'md',
  ...props
}) => {
  const paddingClass = getBlockPaddingClass(paddingTop, paddingBottom, 'md')

  return (
    <section className={cn("w-full", paddingClass)}>
      <div className="mx-auto max-w-7xl">
        <AnimatedTwoColumn {...props} />
      </div>
    </section>
  )
}
