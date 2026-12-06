import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { mcpCollections } from './collections'
import { importMediaFromUrl } from './tools'

/**
 * Payload v4 MCP plugin instance.
 *
 * Endpoint: POST /api/mcp
 * Auth:     Built-in OAuth (default in v4) or Payload user API keys
 *           (`Authorization: users API-Key <key>`).
 *
 * To expose or restrict collections, edit ./collections.ts.
 * To add custom tools, add a file to ./tools/ and export it from ./tools/index.ts.
 */
export const mcp = mcpPlugin({
  collections: mcpCollections,
  tools: {
    importMediaFromUrl,
  },
  mcp: {
    serverOptions: {
      serverInfo: {
        name: 'Juan C Botero — Portfolio MCP',
        version: '2.0.0',
      },
    },
  },
})
