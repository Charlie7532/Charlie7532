/**
 * Explicit schema push script for development against Neon Postgres.
 * Uses the unpooled connection string (`DATABASE_URL_UNPOOLED`) and runs once
 * in a dedicated process so `next dev --turbopack` never storms the database
 * with `drizzle-kit` introspection queries on HMR reloads.
 *
 * Run with:
 *   pnpm db:push
 */

import type { Payload } from 'payload'

export async function run({ payload }: { payload: Payload }) {
  payload.logger.info('✓ Payload database schema push complete')
}
