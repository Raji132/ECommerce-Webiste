import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Loader from '../components/common/Loader.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { authApi } from '../services/service.js'
import { getErrorMessage } from '../utils/errorHandler.js'

function AuthSuccess() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { login } = useAuth()

  useEffect(() => {
    const token = searchParams.get('token')
    const error = searchParams.get('error')

    if (error || !token) {
      const msg = error || 'Google authentication failed. Please try again.'
      navigate(`/login?error=${encodeURIComponent(msg)}`, { replace: true })
      return undefined
    }

    let active = true

    authApi
      .getMe(token)
      .then((user) => {
        if (!active) return
        login({ token, user })
        navigate('/home', { replace: true })
      })
      .catch((err) => {
        if (!active) return
        const msg = getErrorMessage(err, 'Could not complete Google sign-in.')
        navigate(`/login?error=${encodeURIComponent(msg)}`, { replace: true })
      })

    return () => {
      active = false
    }
  }, [searchParams, login, navigate])

  return <Loader fullPage label="Completing Google sign-in..." />
}

export default AuthSuccess
