/** Scheduling for the kitten mascot: what it does next, where, and when it comes back. */

export type MascotAct = 'peek' | 'walk'

export interface Appearance {
  act: MascotAct
  /** Walking direction (ignored for a peek). */
  direction: 'left' | 'right'
  /** Where a peek happens, in % of the screen width from the left. */
  position: number
  /** How long to stay away after this appearance. */
  delayMs: number
}

export const FIRST_VISIT_DELAY_MS = 6_000
export const MIN_GAP_MS = 25_000
export const MAX_GAP_MS = 60_000

/** Picks the next appearance; `random` is injectable so tests are deterministic. */
export function pickAppearance(random: () => number = Math.random): Appearance {
  const act: MascotAct = random() < 0.55 ? 'peek' : 'walk'
  const direction = random() < 0.5 ? 'right' : 'left'
  const position = Math.round(10 + random() * 75)
  const delayMs = Math.round(MIN_GAP_MS + random() * (MAX_GAP_MS - MIN_GAP_MS))
  return { act, direction, position, delayMs }
}
