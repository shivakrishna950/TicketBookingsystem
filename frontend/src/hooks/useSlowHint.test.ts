import { act, renderHook } from '@testing-library/react'
import { useSlowHint } from './useSlowHint'

describe('useSlowHint', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('turns on only after the work has been running for a while', () => {
    const { result } = renderHook(() => useSlowHint(true, 4000))
    expect(result.current).toBe(false)
    act(() => vi.advanceTimersByTime(3999))
    expect(result.current).toBe(false)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe(true)
  })

  it('turns off again as soon as the work finishes', () => {
    const { result, rerender } = renderHook(({ busy }) => useSlowHint(busy, 4000), { initialProps: { busy: true } })
    act(() => vi.advanceTimersByTime(4000))
    expect(result.current).toBe(true)
    rerender({ busy: false })
    expect(result.current).toBe(false)
  })

  it('stays off when nothing is running', () => {
    const { result } = renderHook(() => useSlowHint(false, 4000))
    act(() => vi.advanceTimersByTime(10_000))
    expect(result.current).toBe(false)
  })
})
