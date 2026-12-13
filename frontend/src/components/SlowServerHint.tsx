import { HourglassMediumIcon } from '@phosphor-icons/react'
import { useSlowHint } from '../hooks/useSlowHint'

/** Shown under a form whose request is taking long, most likely because the API is waking up. */
export default function SlowServerHint({ busy }: { busy: boolean }) {
  const slow = useSlowHint(busy)
  if (!slow) return null
  return (
    <p role="status" className="flex items-start gap-2 rounded-xl bg-subtle p-3 caption-2 text-muted">
      <HourglassMediumIcon className="mt-0.5 h-4 w-4 shrink-0 animate-pulse text-accent" aria-hidden="true" />
      Waking up the server. The first request after a quiet spell can take up to a minute, then everything is quick.
    </p>
  )
}
