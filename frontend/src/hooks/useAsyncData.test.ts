import { act, renderHook, waitFor } from '@testing-library/react'
import { useAsyncData } from './useAsyncData'

/** A promise we can resolve or reject from the test. */
function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (error: Error) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('useAsyncData', () => {
  it('starts loading, then exposes the data', async () => {
    const request = deferred<string[]>()
    const load = () => request.promise
    const { result } = renderHook(() => useAsyncData(load))

    expect(result.current.loading).toBe(true)
    expect(result.current.data).toBeUndefined()

    await act(async () => request.resolve(['a']))
    expect(result.current).toMatchObject({ loading: false, data: ['a'], error: undefined })
  })

  it('exposes the error message when loading fails', async () => {
    const load = () => Promise.reject(new Error('Server down'))
    const { result } = renderHook(() => useAsyncData(load))
    await waitFor(() => expect(result.current.error).toBe('Server down'))
    expect(result.current.loading).toBe(false)
  })

  it('loads again on reload()', async () => {
    const load = vi.fn().mockResolvedValueOnce(1).mockResolvedValueOnce(2)
    const { result } = renderHook(() => useAsyncData(load))
    await waitFor(() => expect(result.current.data).toBe(1))

    act(() => result.current.reload())
    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.data).toBe(2))
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('ignores a slow response that arrives after a newer request', async () => {
    const slow = deferred<string>()
    const fast = deferred<string>()
    const { result, rerender } = renderHook(({ load }) => useAsyncData(load), {
      initialProps: { load: () => slow.promise },
    })

    rerender({ load: () => fast.promise })
    await act(async () => fast.resolve('new search'))
    await act(async () => slow.resolve('old search'))

    expect(result.current.data).toBe('new search')
  })

  it('lets callers update the loaded data locally', async () => {
    const load = () => Promise.resolve([1, 2])
    const { result } = renderHook(() => useAsyncData(load))
    await waitFor(() => expect(result.current.data).toEqual([1, 2]))

    act(() => result.current.setData((list) => list.filter((n) => n !== 1)))
    expect(result.current.data).toEqual([2])
  })
})
