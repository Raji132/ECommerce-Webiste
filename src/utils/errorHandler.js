const HTTP_STATUS_MESSAGES = {
  400: 'Invalid request. Please check your details and try again.',
  401: 'Invalid credentials or your session has expired. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  404: 'Requested service or resource could not be found.',
  408: 'The request timed out. Please try again.',
  409: 'This record already exists or conflicts with existing data.',
  422: 'Please check the entered details and try again.',
  429: 'Too many requests. Please wait a moment and try again.',
  500: 'Server error occurred. Please try again later.',
  502: 'Server is temporarily unavailable. Please try again later.',
  503: 'Service is temporarily unavailable. Please try again later.',
  504: 'Server took too long to respond. Please try again later.',
}

const NETWORK_ERROR_PATTERNS = [
  'failed to fetch',
  'networkerror',
  'network request failed',
  'load failed',
  'err_connection_refused',
  'err_network',
  'econnrefused',
  'the internet connection appears to be offline',
]

const INTERNAL_CONFIG_PATTERNS = [
  '.env',
  'google_client_id',
  'google_client_secret',
  'smtp_',
  'jwt_secret',
  'database_url',
  'tenants table',
]

export const NETWORK_ERROR_MESSAGE =
  'Unable to connect to the server. Please check your connection or try again later.'
export const OFFLINE_ERROR_MESSAGE =
  'You appear to be offline. Please check your internet connection and try again.'
export const TIMEOUT_ERROR_MESSAGE =
  'The request timed out. Please try again.'
export const GOOGLE_UNAVAILABLE_MESSAGE =
  'Google sign-in is currently unavailable. Please sign in with your email and password.'
export const DEFAULT_ERROR_MESSAGE =
  'Something went wrong. Please try again.'

export class ApiError extends Error {
  constructor(
    message,
    { status = 0, data = null, isNetworkError = false, cause } = {}
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
    this.isNetworkError = isNetworkError
    if (cause !== undefined) {
      this.cause = cause
    }
  }
}

export function isNetworkError(error) {
  if (!error) return false
  if (error.isNetworkError) return true
  if (error.name === 'TypeError' || error instanceof TypeError) return true

  const message = String(error.message || error).toLowerCase()
  return NETWORK_ERROR_PATTERNS.some((pattern) => message.includes(pattern))
}

export function getHttpErrorMessage(status, fallback = DEFAULT_ERROR_MESSAGE) {
  if (status && HTTP_STATUS_MESSAGES[status]) {
    return HTTP_STATUS_MESSAGES[status]
  }
  if (status >= 500) {
    return 'Server error occurred. Please try again later.'
  }
  return fallback
}

function sanitizeErrorMessage(rawMessage, fallback = DEFAULT_ERROR_MESSAGE) {
  const trimmed = String(rawMessage || '').trim()
  if (!trimmed) return fallback

  const lower = trimmed.toLowerCase()
  if (NETWORK_ERROR_PATTERNS.some((pattern) => lower.includes(pattern))) {
    return typeof navigator !== 'undefined' && navigator.onLine === false
      ? OFFLINE_ERROR_MESSAGE
      : NETWORK_ERROR_MESSAGE
  }

  if (INTERNAL_CONFIG_PATTERNS.some((pattern) => lower.includes(pattern))) {
    if (lower.includes('google')) {
      return GOOGLE_UNAVAILABLE_MESSAGE
    }
    if (lower.includes('smtp') || lower.includes('email')) {
      return 'Email verification service is currently unavailable. Please try again later.'
    }
    return fallback
  }

  return trimmed
}

export function getErrorMessage(error, fallback = DEFAULT_ERROR_MESSAGE) {
  if (!error) return fallback

  if (typeof error === 'string') {
    return sanitizeErrorMessage(error, fallback)
  }

  if (error?.name === 'AbortError') {
    return TIMEOUT_ERROR_MESSAGE
  }

  if (isNetworkError(error)) {
    return typeof navigator !== 'undefined' && navigator.onLine === false
      ? OFFLINE_ERROR_MESSAGE
      : NETWORK_ERROR_MESSAGE
  }

  if (error instanceof ApiError) {
    return sanitizeErrorMessage(
      error.message || getHttpErrorMessage(error.status, fallback),
      fallback
    )
  }

  if (typeof error?.message === 'string' && error.message.trim()) {
    return sanitizeErrorMessage(error.message, fallback)
  }

  return getHttpErrorMessage(error?.status, fallback)
}

export function normalizeApiError(error, fallback = DEFAULT_ERROR_MESSAGE) {
  if (error instanceof ApiError) {
    return error
  }

  const network = isNetworkError(error)
  const message = getErrorMessage(error, fallback)

  return new ApiError(message, {
    status: error?.status || 0,
    data: error?.data ?? null,
    isNetworkError: network,
    cause: error,
  })
}
