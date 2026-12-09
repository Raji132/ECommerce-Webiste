const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')
const DEFAULT_TENANT_CODE = import.meta.env.VITE_TENANT_CODE || 'default'

export function resolveAssetUrl(pathOrUrl) {
  if (!pathOrUrl) return ''
  if (/^(https?:)?\/\//i.test(pathOrUrl) || pathOrUrl.startsWith('data:')) {
    return pathOrUrl
  }
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  return `${API_ORIGIN}${normalizedPath}`
}

function buildQueryString(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value))
    }
  })
  const str = query.toString()
  return str ? `?${str}` : ''
}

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

  let response
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  } catch {
    if (authToken && !endpoint.startsWith('/auth/me')) {
      window.dispatchEvent(
        new CustomEvent('apex:session-invalid', {
          detail: {
            message: 'Unable to reach the server. Please sign in again.',
          },
        })
      )
    }
    const networkError = new Error('Unable to connect to the server.')
    networkError.isNetworkError = true
    throw networkError
  }

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const errorMessage =
      payload?.message ||
      (Array.isArray(payload?.errors) && payload.errors[0]) ||
      `Request failed (${response.status})`

    if (
      authToken &&
      !endpoint.startsWith('/auth/me') &&
      (response.status === 401 || response.status === 503)
    ) {
      window.dispatchEvent(
        new CustomEvent('apex:session-invalid', {
          detail: { status: response.status, message: errorMessage },
        })
      )
    }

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

export const catalogApi = {
  getHome() {
    return apiRequest('/store/home', { method: 'GET' })
  },
  getBrands() {
    return apiRequest('/brands', { method: 'GET' })
  },
  getCategories() {
    return apiRequest('/categories', { method: 'GET' })
  },
  getProducts(params = {}) {
    return apiRequest(`/products${buildQueryString(params)}`, { method: 'GET' })
  },
  getProductById(productId) {
    return apiRequest(`/products/${encodeURIComponent(productId)}`, {
      method: 'GET',
    })
  },
}

export const cartApi = {
  getCart() {
    return apiRequest('/cart', { method: 'GET' })
  },
  addItem(data) {
    return apiRequest('/cart/items', { method: 'POST', body: data })
  },
  updateItem(itemId, data) {
    return apiRequest(`/cart/items/${encodeURIComponent(itemId)}`, {
      method: 'PATCH',
      body: data,
    })
  },
  removeItem(itemId) {
    return apiRequest(`/cart/items/${encodeURIComponent(itemId)}`, {
      method: 'DELETE',
    })
  },
}

export const wishlistApi = {
  getWishlist() {
    return apiRequest('/wishlist', { method: 'GET' })
  },
  toggleItem(data) {
    return apiRequest('/wishlist', { method: 'POST', body: data })
  },
}
