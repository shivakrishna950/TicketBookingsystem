import { useCallback, useEffect, useState } from 'react'

interface Settled<T> {
  /** Identifies which request produced this result. */
  load: () => Promise<T>
  attempt: number
  data?: T
  error?: string
}

export interface AsyncData<T> {
  data: T | undefined
  error: string | undefined
  loading: boolean
  /** Runs the same request again. */
  reload: () => void
  /** Updates the loaded data locally, e.g. after a successful mutation. */
  setData: (update: (current: T) => T) => void
}

/**
 * Loads data with `load` and tracks loading/error state.
 * Pass a memoised `load` (useCallback): a new function starts a new request.
 * Only the result of the latest request is shown, so a slow, outdated response never
 * overwrites a newer one. State is only set when a request settles, never synchronously
 * inside the effect.
 */
export function useAsyncData<T>(load: () => Promise<T>): AsyncData<T> {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled<T> | null>(null)

  useEffect(() => {
    let current = true
    load().then(
      (data) => current && setSettled({ load, attempt, data }),
      (error: Error) => current && setSettled({ load, attempt, error: error.message }),
    )
    return () => {
      current = false
    }
  }, [load, attempt])

  const isLatest = settled !== null && settled.load === load && settled.attempt === attempt

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const setData = useCallback(
    (update: (current: T) => T) =>
      setSettled((s) => (s && s.data !== undefined ? { ...s, data: update(s.data) } : s)),
    [],
  )

  return {
    data: isLatest ? settled.data : undefined,
    error: isLatest ? settled.error : undefined,
    loading: !isLatest,
    reload,
    setData,
  }
}
