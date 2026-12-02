import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '../services/service.js'

const AuthContext = createContext(null)

function readStoredUser() {
  try {
    const saved = localStorage.getItem('apex_user')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

function readStoredToken() {
  try {
    return localStorage.getItem('apex_token') || ''
  } catch {
    return ''
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [token, setToken] = useState(readStoredToken)

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('apex_user', JSON.stringify(user))
      } else {
        localStorage.removeItem('apex_user')
      }
    } catch {
      // Ignore storage errors
    }
  }, [user])

  useEffect(() => {
    try {
      if (token) {
        localStorage.setItem('apex_token', token)
      } else {
        localStorage.removeItem('apex_token')
      }
    } catch {
      // Ignore storage errors
    }
  }, [token])

  const logout = useCallback(() => {
    setUser(null)
    setToken('')
    try {
      localStorage.removeItem('apex_user')
      localStorage.removeItem('apex_token')
    } catch {
      // Storage error
    }
  }, [])

  // Refresh session profile when token exists
  useEffect(() => {
    if (!token) return undefined
    let active = true

    authApi
      .getMe(token)
      .then((profile) => {
        if (active && profile) {
          setUser(profile)
        }
      })
      .catch((err) => {
        if (active && err.status === 401) {
          logout()
        }
      })

    return () => {
      active = false
    }
  }, [token, logout])

  const login = useCallback((authData) => {
    if (authData?.user && authData?.token) {
      setUser(authData.user)
      setToken(authData.token)
      return authData.user
    }

    const formattedUser = {
      email: authData?.email,
      name:
        authData?.name ||
        (authData?.email ? authData.email.split('@')[0] : 'Collector'),
    }
    setUser(formattedUser)
    return formattedUser
  }, [])

  const updateUser = useCallback((updatedUser) => {
    setUser((prev) => ({ ...(prev || {}), ...updatedUser }))
  }, [])

  const isLoggedIn = Boolean(user && token)

  return (
    <AuthContext.Provider
      value={{ user, token, isLoggedIn, login, updateUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
