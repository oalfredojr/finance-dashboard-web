import axios, { AxiosError, AxiosInstance } from 'axios'

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Validates a post-login return path. Only same-origin absolute paths are
 * accepted; protocol-relative (`//host`), backslash and absolute URLs are
 * rejected to avoid open redirects. Returns null when not usable.
 */
export function validateNextPath(next: string | null | undefined): string | null {
  if (!next) return null
  if (!next.startsWith('/') || next.startsWith('//') || next.includes('\\')) {
    return null
  }
  let url: URL
  try {
    url = new URL(next, 'http://internal.invalid')
  } catch {
    return null
  }
  if (url.origin !== 'http://internal.invalid') return null
  if (url.pathname === '/login' || url.pathname === '/register') return null
  return `${url.pathname}${url.search}${url.hash}`
}

interface ApiErrorBody {
  message?: string | string[]
  error?: string
}

/** Extracts a human-readable message from an unknown thrown value. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const body = error.response?.data
    const message = Array.isArray(body?.message)
      ? body.message.join(' ')
      : body?.message || body?.error
    if (message) return message
    // Network/timeout errors have no response body; axios' own message
    // ("Network Error") is still more useful than the generic fallback,
    // but "Request failed with status code 500" is not.
    if (!error.response && error.message) return error.message
    return fallback
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

// Interceptor para adicionar token JWT
api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Single-flight guard: parallel 401s must trigger only one redirect.
let redirectingToLogin = false

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const requestUrl = error.config?.url ?? ''
    const isAuthRequest = /(^|\/)auth\//.test(requestUrl)
    if (
      error.response?.status === 401 &&
      !isAuthRequest &&
      typeof window !== 'undefined' &&
      window.location.pathname !== '/login' &&
      !redirectingToLogin
    ) {
      // Token expirado ou inválido
      redirectingToLogin = true
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      const next = validateNextPath(
        `${window.location.pathname}${window.location.search}${window.location.hash}`
      )
      const target = next
        ? `/login?next=${encodeURIComponent(next)}`
        : '/login'
      window.location.assign(target)
    }
    return Promise.reject(error)
  }
)

export default api
