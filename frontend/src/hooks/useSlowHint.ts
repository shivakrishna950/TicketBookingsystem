import { useEffect, useState } from 'react'

/** True once `busy` has stayed true for `delayMs`; resets as soon as the work finishes. */
export function useSlowHint(busy: boolean, delayMs = 4000): boolean {
  const [slowSince, setSlowSince] = useState<boolean>(false)

  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => setSlowSince(true), delayMs)
    return () => {
      clearTimeout(timer)
      setSlowSince(false)
    }
  }, [busy, delayMs])

  return busy && slowSince
}
