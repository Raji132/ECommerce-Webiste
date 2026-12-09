import './Login.css'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import AuthField from '../components/common/AuthField.jsx'
import AuthShell from '../components/common/AuthShell.jsx'
import FormError from '../components/common/FormError.jsx'
import { getAuthFormError, validateLoginFields } from '../utils/authForm.js'
import { useAuth } from '../hooks/useAuth.js'
import { useAuthForm } from '../hooks/useAuthForm.js'
import { authApi, getGoogleAuthUrl } from '../services/service.js'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const { login } = useAuth()
  const {
    fieldErrors,
    formError,
    setFormError,
    clearFieldError,
    validateFields,
  } = useAuthForm(() => searchParams.get('error') || location.state?.error || '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (searchParams.has('error')) {
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  useEffect(() => {
    if (location.state?.error) {
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.pathname, location.state, navigate])

  async function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') || '').trim()
    const password = String(formData.get('password') || '')

    if (!validateFields(validateLoginFields({ email, password }))) {
      return
    }

    setIsSubmitting(true)

    try {
      const result = await authApi.login({ email, password })
      login(result)
      navigate('/home')
    } catch (err) {
      setFormError(getAuthFormError(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleGoogleLogin() {
    setFormError('')
    window.location.href = getGoogleAuthUrl()
  }

  return (
    <AuthShell
      ariaLabel="Sign in"
      title="Welcome back."
      subtitle="Sign in to your collector account."
    >
      <form className="login-form" noValidate onSubmit={handleSubmit}>
        <AuthField
          id="login-email"
          name="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={fieldErrors.email}
          onChange={() => clearFieldError('email')}
        />

        <AuthField
          id="login-password"
          name="password"
          label="Password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          error={fieldErrors.password}
          onChange={() => clearFieldError('password')}
        />

        <div className="login-options">
          <label className="login-remember">
            <input type="checkbox" />
            <span>Remember me</span>
          </label>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        <FormError message={formError} className="form-error--summary" />
        <button className="login-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="login-signup">
        New here? <Link to="/register">Create an account</Link>
      </p>
      <button
        className="login-google"
        type="button"
        onClick={handleGoogleLogin}
      >
        Continue with Google
      </button>
    </AuthShell>
  )
}

export default Login
