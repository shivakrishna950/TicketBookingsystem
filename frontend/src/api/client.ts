/** Small fetch wrapper: JSON in and out, bearer token, consistent errors. */

// Trailing slashes are removed so both "https://api.example.com" and "https://api.example.com/" work.
const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')
export const TOKEN_KEY = 'eventra.token'

/** Absolute URL for a path served by the API (e.g. an event picture used in <img src>). */
export function assetUrl(path: string): string {
  return path.startsWith('/') ? `${BASE_URL}${path}` : path
}

/** An error response from the API (or a network failure, status 0). */
export class ApiError extends Error {
  readonly status: number
  readonly details?: Record<string, string>

  constructor(message: string, status: number, details?: Record<string, string>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

let onUnauthorized: (() => void) | null = null

/** Registers a callback run whenever the API answers 401 (e.g. the token expired). */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
}

export async function apiRequest<T>(path: string, { method = 'GET', body }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Could not reach the server. Please check your connection and try again.', 0)
  }

  if (response.status === 204) return undefined as T
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    if (response.status === 401) onUnauthorized?.()
    throw new ApiError(data?.error?.message ?? 'Something went wrong', response.status, data?.error?.details)
  }
  return data as T
}
