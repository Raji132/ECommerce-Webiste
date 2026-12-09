import { createContext, useState, useEffect, useCallback, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { authApi } from '../services/service.js'
import { AUTH_PATHS } from '../utils/authForm.js'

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

function getSessionInvalidMessage(err) {
  if (!err?.status || err.status === 503 || err.status >= 500) {
    return 'Session ended because the database or server is unavailable. Please sign in again.'
  }
  return err?.message || 'Your session has expired. Please sign in again.'
}

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const pathnameRef = useRef(pathname)

  useEffect(() => {
    pathnameRef.current = pathname
  }, [pathname])

  const [user, setUser] = useState(readStoredUser)
  const [token, setToken] = useState(readStoredToken)
  const [verifiedToken, setVerifiedToken] = useState('')
  const isVerifying = Boolean(token) && verifiedToken !== token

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
    setVerifiedToken('')
    try {
      localStorage.removeItem('apex_user')
      localStorage.removeItem('apex_token')
    } catch {
      // Storage error
    }
  }, [])

  const expireSession = useCallback(
    (message) => {
      logout()
      if (!AUTH_PATHS.has(pathnameRef.current)) {
        navigate('/login', {
          replace: true,
          ...(message ? { state: { error: message } } : {}),
        })
      }
    },
    [logout, navigate]
  )

  useEffect(() => {
    const handleSessionInvalid = (event) => {
      expireSession(event?.detail?.message)
    }
    window.addEventListener('apex:session-invalid', handleSessionInvalid)
    return () => {
      window.removeEventListener('apex:session-invalid', handleSessionInvalid)
    }
  }, [expireSession])

  // Verify active session against backend/database on load or token change
  useEffect(() => {
    if (!token || verifiedToken === token) {
      return undefined
    }
    let active = true

    authApi
      .getMe(token)
      .then((profile) => {
        if (!active) return
        if (profile) {
          setUser(profile)
        }
        setVerifiedToken(token)
      })
      .catch((err) => {
        if (!active) return
        expireSession(getSessionInvalidMessage(err))
      })

    return () => {
      active = false
    }
  }, [token, verifiedToken, expireSession])

  const login = useCallback((authData) => {
    if (authData?.user && authData?.token) {
      setUser(authData.user)
      setToken(authData.token)
      setVerifiedToken(authData.token)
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
      value={{ user, token, isLoggedIn, isVerifying, login, updateUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext
