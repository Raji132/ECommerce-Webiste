const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const DEFAULT_TENANT_CODE = import.meta.env.VITE_TENANT_CODE || 'default'

export function getAuthToken() {
  try {
    return localStorage.getItem('apex_token') || ''
  } catch {
    return ''
  }
}

export function getGoogleAuthUrl(tenantCode) {
  const code = tenantCode || DEFAULT_TENANT_CODE
  return `${API_BASE_URL}/auth/google?tenant=${encodeURIComponent(code)}`
}

export async function apiRequest(
  endpoint,
  { method = 'GET', body, token, tenantCode } = {}
) {
  const authToken = token !== undefined ? token : getAuthToken()
  const headers = {
    'Content-Type': 'application/json',
    'x-tenant-code': tenantCode || DEFAULT_TENANT_CODE,
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const errorMessage =
      payload?.message ||
      (Array.isArray(payload?.errors) && payload.errors[0]) ||
      `Request failed (${response.status})`
    const error = new Error(errorMessage)
    error.status = response.status
    error.data = payload
    throw error
  }

  return payload?.data ?? payload
}

export const authApi = {
  register(data) {
    return apiRequest('/auth/register', { method: 'POST', body: data })
  },
  login(data) {
    return apiRequest('/auth/login', { method: 'POST', body: data })
  },
  forgotPassword(data) {
    return apiRequest('/auth/forgot-password', { method: 'POST', body: data })
  },
  verifyOtp(data) {
    return apiRequest('/auth/verify-otp', { method: 'POST', body: data })
  },
  resetPassword(data) {
    return apiRequest('/auth/reset-password', { method: 'POST', body: data })
  },
  getMe(token) {
    return apiRequest('/auth/me', { method: 'GET', token })
  },
  changePassword(data) {
    return apiRequest('/auth/change-password', { method: 'POST', body: data })
  },
}

export const userApi = {
  getProfile() {
    return apiRequest('/user/profile', { method: 'GET' })
  },
  updateProfile(data) {
    return apiRequest('/user/profile', { method: 'PUT', body: data })
  },
}
