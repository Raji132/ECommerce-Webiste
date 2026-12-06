import {
  ApiError,
  getHttpErrorMessage,
  normalizeApiError,
} from '../utils/errorHandler.js'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const DEFAULT_TENANT_CODE = import.meta.env.VITE_TENANT_CODE || 'default'

export function resolveActiveTenantCode(explicitTenantCode) {
  if (explicitTenantCode) return explicitTenantCode

  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search)
      const urlTenant = params.get('tenant')
      if (urlTenant && urlTenant.trim()) {
        const clean = urlTenant.trim().toLowerCase()
        window.sessionStorage.setItem('apex_tenant_code', clean)
        return clean
      }
      const storedTenant = window.sessionStorage.getItem('apex_tenant_code')
      if (storedTenant && storedTenant.trim()) {
        return storedTenant.trim().toLowerCase()
      }
    } catch {
      // Ignore storage/URL access errors
    }
  }

  return DEFAULT_TENANT_CODE
}

export function getAuthToken() {
  try {
    return localStorage.getItem('apex_token') || ''
  } catch {
    return ''
  }
}

export function getGoogleAuthUrl(tenantCode) {
  const code = resolveActiveTenantCode(tenantCode)
  return `${API_BASE_URL}/auth/google?tenant=${encodeURIComponent(code)}`
}

export async function apiRequest(
  endpoint,
  { method = 'GET', body, token, tenantCode, signal } = {}
) {
  const authToken = token !== undefined ? token : getAuthToken()
  const activeTenant = resolveActiveTenantCode(tenantCode)
  const headers = {
    'Content-Type': 'application/json',
    'x-tenant-code': activeTenant,
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      signal,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  } catch (err) {
    throw normalizeApiError(err)
  }

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const errorMessage =
      payload?.message ||
      (Array.isArray(payload?.errors) && payload.errors[0]) ||
      payload?.error ||
      getHttpErrorMessage(response.status)

    throw new ApiError(errorMessage, {
      status: response.status,
      data: payload,
    })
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

export const storeApi = {
  getConfig() {
    return apiRequest('/store/config', { method: 'GET' })
  },
}

export const catalogApi = {
  getCategories() {
    return apiRequest('/categories', { method: 'GET' })
  },
  getProducts(params = {}) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        searchParams.set(key, String(value))
      }
    })
    const qs = searchParams.toString()
    return apiRequest(`/products${qs ? `?${qs}` : ''}`, { method: 'GET' })
  },
  getProductById(idOrSlug) {
    return apiRequest(`/products/${encodeURIComponent(idOrSlug)}`, {
      method: 'GET',
    })
  },
}
