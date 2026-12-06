import { defineTool } from '@payloadcms/plugin-mcp'

/**
 * MCP tool: importMediaFromUrl
 *
 * Downloads an image from a public URL and creates a Payload media record.
 * Returns the new media ID, URL, and dimensions.
 */
export const importMediaFromUrl = defineTool({
  description:
    'Download an image from a public URL and upload it to the Payload media library. ' +
    'Returns the new media record ID and URL. ' +
    'Use this to import images from external sources (e.g. WordPress blogs) without needing a local file or multipart upload.',
  input: {
    type: 'object',
    properties: {
      url: {
        type: 'string',
        format: 'uri',
        description: 'Public URL of the image to download and import',
      },
      alt: {
        type: 'string',
        description: 'Alt text / accessible description for the image',
      },
    },
    required: ['url'],
  },
}).handler(async ({ input, req, authorizedMCP }) => {
  try {
    const url = String(input.url)
    const alt = typeof input.alt === 'string' ? input.alt : undefined
    const cleanUrl = url.split('?')[0]!
    const name = cleanUrl.split('/').pop() ?? 'imported-image'

    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; payload-mcp/1.0)' },
    })

    if (!res.ok) {
      return {
        content: [{ type: 'text' as const, text: `Failed to download: HTTP ${res.status} — ${url}` }],
      }
    }

    const mimetype = (res.headers.get('content-type') ?? 'image/jpeg').split(';')[0]!.trim()
    const data = Buffer.from(await res.arrayBuffer())

    const media = await req.payload.create({
      collection: 'media',
      data: { alt: alt ?? name },
      file: { data, mimetype, name, size: data.length },
      overrideAccess: authorizedMCP.overrideAccess,
      req,
    })

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify({
            id: media.id,
            url: media.url,
            filename: media.filename,
            width: media.width,
            height: media.height,
          }),
        },
      ],
    }
  } catch (err) {
    return {
      content: [{ type: 'text' as const, text: `Error: ${(err as Error).message}` }],
    }
  }
})
