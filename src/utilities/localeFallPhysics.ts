export interface AleatoryFallParams {
  delayMs: number
  durationMs: number
  midX: number
  midY: number
  midRot: number
  bounceX: number
  bounceY: number
  bounceRot: number
  endX: number
  endY: number
  endRot: number
}

/** Fast deterministic PRNG (Mulberry32) so each element gets varied, non-uniform motion */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const range = (rand: () => number, min: number, max: number): number =>
  min + rand() * (max - min)

/**
 * Generates aleatory "gravity-release + neighbor collision bounce" parameters.
 *
 * Neighboring indices bias their initial slip and bounce recoil in opposite
 * directions so stacked blocks feel like they briefly clip and jostle each
 * other on the way down once the force holding them lets go.
 */
export function createAleatoryFallParams(
  index: number,
  transitionId: number,
  extraSeed = 0,
): AleatoryFallParams {
  const seed =
    Math.imul(transitionId + 1, 2654435761) ^
    Math.imul(index + 1, 1597334677) ^
    Math.imul(extraSeed + 1, 2246822519)
  const rand = mulberry32(seed)

  // Alternate primary lateral bias between neighbors, with occasional random flip
  const neighborSign = index % 2 === 0 ? 1 : -1
  const dir = rand() > 0.2 ? neighborSign : -neighborSign

  const delayMs = Math.round(range(rand, 0, 95))
  const durationMs = Math.round(range(rand, 470, 560))

  // Phase 1: grip releases, starts slipping downward & tilting
  const midX = Number((dir * range(rand, 4, 12)).toFixed(1))
  const midY = Number(range(rand, 18, 30).toFixed(1))
  const midRot = Number((dir * range(rand, 1.4, 3.2)).toFixed(2))

  // Phase 2: brief collision/recoil against neighboring element (reverses tilt & kicks back slightly)
  const bounceX = Number((-dir * range(rand, 6, 16)).toFixed(1))
  const bounceY = Number((midY - range(rand, 7, 14)).toFixed(1))
  const bounceRot = Number((-dir * range(rand, 2.2, 5.2)).toFixed(2))

  // Phase 3: deflected tumble & accelerating plummet all the way off the bottom of the viewport
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 900
  const endDir = rand() > 0.35 ? -dir : dir
  const endX = Number((endDir * range(rand, 16, 42)).toFixed(1))
  const endY = Math.round(viewportH * range(rand, 1.08, 1.28))
  const endRot = Number((endDir * range(rand, 8, 18)).toFixed(2))

  return {
    delayMs,
    durationMs,
    midX,
    midY,
    midRot,
    bounceX,
    bounceY,
    bounceRot,
    endX,
    endY,
    endRot,
  }
}

export function applyAleatoryFallCssVars(el: HTMLElement, params: AleatoryFallParams): void {
  el.style.setProperty('--fall-delay', `${params.delayMs}ms`)
  el.style.setProperty('--fall-duration', `${params.durationMs}ms`)
  el.style.setProperty('--fall-mid-x', `${params.midX}px`)
  el.style.setProperty('--fall-mid-y', `${params.midY}px`)
  el.style.setProperty('--fall-mid-rot', `${params.midRot}deg`)
  el.style.setProperty('--fall-bounce-x', `${params.bounceX}px`)
  el.style.setProperty('--fall-bounce-y', `${params.bounceY}px`)
  el.style.setProperty('--fall-bounce-rot', `${params.bounceRot}deg`)
  el.style.setProperty('--fall-end-x', `${params.endX}px`)
  el.style.setProperty('--fall-end-y', `${params.endY}px`)
  el.style.setProperty('--fall-end-rot', `${params.endRot}deg`)
}
