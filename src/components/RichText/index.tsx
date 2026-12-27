import { AppStoreBadgesBlock } from '@/blocks/AppStoreBadges/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { TwoColumnTextImage } from '@/blocks/TwoColumnTextImage/Component'
import { IconGridBlock } from '@/blocks/IconGrid/Component'
import { TechStackBlock } from '@/blocks/TechStack/Component'
import { ImageContentBlock } from '@/blocks/ImageContent/Component'
import { TextSectionBlock } from '@/blocks/TextSection/Component'
import { EmbedCodeBlock } from '@/blocks/EmbedCode/Component'
import { FeatureCards } from '@/blocks/FeatureCards/Component'
import { ImageGalleryBlock } from '@/blocks/ImageGallery/Component'
import {
  DefaultNodeTypes,
  SerializedBlockNode,
  SerializedLinkNode,
} from '@payloadcms/richtext-lexical'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import {
  JSXConvertersFunction,
  LinkJSXConverter,
  RichText as ConvertRichText,
} from '@payloadcms/richtext-lexical/react'

import { CodeBlock, CodeBlockProps } from '@/blocks/Code/Component'

import type {
  BannerBlock as BannerBlockProps,
  CallToActionBlock as CTABlockProps,
  MediaBlock as MediaBlockProps,
} from '@/payload-types'
import { BannerBlock } from '@/blocks/Banner/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { cn } from '@/utilities/ui'

type NodeTypes =
  | DefaultNodeTypes
  | SerializedBlockNode<CTABlockProps | MediaBlockProps | BannerBlockProps | CodeBlockProps>

const internalDocToHref = ({ linkNode }: { linkNode: SerializedLinkNode }) => {
  const { value, relationTo } = linkNode.fields.doc!
  if (typeof value !== 'object') {
    throw new Error('Expected value to be an object')
  }
  const slug = value.slug
  return relationTo === 'posts' ? `/posts/${slug}` : `/${slug}`
}

const baseBlockConverters = {
  appStoreBadges: ({ node }: { node: any }) => <AppStoreBadgesBlock {...node.fields} />,
  banner: ({ node }: { node: any }) => <BannerBlock className="col-start-2 mb-4" {...node.fields} />,
  mediaBlock: ({ node }: { node: any }) => (
    <MediaBlock
      className="col-start-1 col-span-3"
      imgClassName="m-0"
      {...node.fields}
      captionClassName="mx-auto max-w-[48rem]"
      enableGutter={false}
      disableInnerContainer={true}
    />
  ),
  code: ({ node }: { node: any }) => <CodeBlock className="col-start-2" {...node.fields} />,
  cta: ({ node }: { node: any }) => <CallToActionBlock {...node.fields} />,
  twoColumnTextImage: ({ node }: { node: any }) => <TwoColumnTextImage {...node.fields} />,
  iconGrid: ({ node }: { node: any }) => <IconGridBlock {...node.fields} />,
  techStack: ({ node }: { node: any }) => <TechStackBlock {...node.fields} />,
  imageContent: ({ node }: { node: any }) => <ImageContentBlock {...node.fields} />,
  textSection: ({ node }: { node: any }) => <TextSectionBlock {...node.fields} />,
  embedCode: ({ node }: { node: any }) => <EmbedCodeBlock {...node.fields} />,
  featureCards: ({ node }: { node: any }) => <FeatureCards {...node.fields} />,
  imageGallery: ({ node }: { node: any }) => <ImageGalleryBlock {...node.fields} />,
}

const jsxConverters: JSXConvertersFunction<NodeTypes> = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({ internalDocToHref }),
  blocks: baseBlockConverters,
})

type Props = {
  data: SerializedEditorState
  enableGutter?: boolean
  enableProse?: boolean
  extraBlockConverters?: Record<string, (props: { node: any }) => React.ReactNode>
} & React.HTMLAttributes<HTMLDivElement>

export default function RichText(props: Props) {
  const { className, enableProse = true, enableGutter = true, extraBlockConverters, ...rest } = props

  const converters: JSXConvertersFunction<NodeTypes> = extraBlockConverters
    ? ({ defaultConverters }) => ({
      ...defaultConverters,
      ...LinkJSXConverter({ internalDocToHref }),
      blocks: { ...baseBlockConverters, ...extraBlockConverters },
    })
    : jsxConverters

  return (
    <ConvertRichText
      converters={converters}
      className={cn(
        'payload-richtext',
        {
          container: enableGutter,
          'max-w-none': !enableGutter,
          'mx-auto prose md:prose-md dark:prose-invert': enableProse,
        },
        className,
      )}
      {...rest}
    />
  )
}
