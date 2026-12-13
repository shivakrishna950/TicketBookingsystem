describe('warmUpApi', () => {
  beforeEach(() => vi.resetModules())

  it('pings the health endpoint once per page load', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"status":"ok"}'))
    vi.stubGlobal('fetch', fetchMock)
    const { warmUpApi } = await import('./warmup')

    warmUpApi()
    warmUpApi()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('/api/health')
  })

  it('never throws when the server is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    const { warmUpApi } = await import('./warmup')

    expect(() => warmUpApi()).not.toThrow()
    await Promise.resolve()
  })

  afterEach(() => vi.unstubAllGlobals())
})
