import { ApiError, apiRequest, setUnauthorizedHandler } from './client'

const jsonResponse = (status: number, body: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

describe('apiRequest', () => {
  const fetchMock = vi.fn()
  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('sends JSON and the stored bearer token', async () => {
    localStorage.setItem('eventra.token', 'abc')
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }))

    const result = await apiRequest('/api/things', { method: 'POST', body: { a: 1 } })

    expect(result).toEqual({ ok: true })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/things')
    expect(init.method).toBe('POST')
    expect(init.body).toBe('{"a":1}')
    expect(init.headers.Authorization).toBe('Bearer abc')
    expect(init.headers['Content-Type']).toBe('application/json')
  })

  it('does not send an Authorization header when logged out', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, []))
    await apiRequest('/api/things')
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined()
  })

  it('returns undefined for 204 No Content', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))
    await expect(apiRequest('/api/things/1', { method: 'DELETE' })).resolves.toBeUndefined()
  })

  it("throws an ApiError carrying the server's message and status", async () => {
    fetchMock.mockResolvedValue(jsonResponse(409, { error: { message: 'Code taken' } }))
    const error = (await apiRequest('/api/things').catch((e) => e)) as ApiError
    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('Code taken')
    expect(error.status).toBe(409)
  })

  it('uses a friendly message when the network fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(apiRequest('/api/things')).rejects.toThrow('Could not reach the server')
  })

  it('calls the unauthorized handler on 401 so the app can log out', async () => {
    const onUnauthorized = vi.fn()
    setUnauthorizedHandler(onUnauthorized)
    fetchMock.mockResolvedValue(jsonResponse(401, { error: { message: 'Invalid or expired token' } }))

    await expect(apiRequest('/api/things')).rejects.toThrow('Invalid or expired token')
    expect(onUnauthorized).toHaveBeenCalled()
    setUnauthorizedHandler(null)
  })
})
