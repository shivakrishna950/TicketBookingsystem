import { assetUrl } from './client'

let started = false

/**
 * The free API host puts the server to sleep after 15 idle minutes, and waking it takes up to a
 * minute. Pinging it as soon as any page opens starts that wake-up while the visitor is still
 * reading or typing, so their first real request is fast. Runs once per page load, never throws.
 */
export function warmUpApi(): void {
  if (started) return
  started = true
  fetch(assetUrl('/api/health')).catch(() => {
    // A failed warm-up is harmless: the real request will report any problem.
  })
}
