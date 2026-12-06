import type { MCPPluginConfig } from '@payloadcms/plugin-mcp'

const disableAllTools = {
  count: false,
  countVersions: false,
  create: false,
  delete: false,
  duplicate: false,
  find: false,
  findDistinct: false,
  findVersionByID: false,
  findVersions: false,
  getCollectionSchema: false,
  getUploadInstructions: false,
  restoreVersion: false,
  update: false,
} as const

/**
 * Collections exposed via the Payload v4 MCP plugin.
 *
 * In Payload v4, collections are opt-out (all collections are exposed by default).
 * We explicitly disable destructive operations where appropriate and disable
 * sensitive/internal collections (`users`, `form-submissions`, `search`).
 */
export const mcpCollections: NonNullable<MCPPluginConfig['collections']> = {
  // ── Portfolio content ────────────────────────────────────────────────────
  projects: {
    description:
      'Portfolio project records. Agents can search, create, and update projects including title, summary, content, technologies, and metadata.',
    tools: { delete: false },
  },
  posts: {
    description:
      'Blog post records. Agents can search, create, and update posts including title, content, categories, and SEO metadata.',
    tools: { delete: false },
  },
  pages: {
    description: 'Static page records.',
    tools: { delete: false },
  },

  // ── Reference data ───────────────────────────────────────────────────────
  technologies: {
    description:
      'Technology / tool records used across projects (name, logo, category, website). Agents can add new technologies and update existing ones.',
    tools: { delete: false },
  },
  categories: {
    description: 'Taxonomy categories used by posts and projects.',
    tools: { delete: false, update: false },
  },
  clients: {
    description: 'Client/company records linked to projects.',
    tools: { delete: false },
  },
  media: {
    description: 'Media library records (images, files).',
    tools: { delete: false },
  },
  testimonials: {
    description:
      'Testimonial records with quote, author name, role, company, avatar, and star rating. Used by testimonial blocks across the site.',
    tools: { delete: false },
  },

  // ── Explicitly excluded sensitive / internal collections ─────────────────
  users: {
    tools: disableAllTools,
  },
  'form-submissions': {
    tools: disableAllTools,
  },
  search: {
    tools: disableAllTools,
  },
}
