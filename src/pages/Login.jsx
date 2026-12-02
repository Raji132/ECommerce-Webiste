import './Login.css'
import loginImage from '../assets/images/login_logo.jpg'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import FormError from '../components/common/FormError.jsx'
import { getAuthFormError, validateEmailPassword } from '../utils/authForm.js'
import { useAuth } from '../hooks/useAuth.js'
import { authApi, getGoogleAuthUrl } from '../services/service.js'

function Login() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { login } = useAuth()
  const [error, setError] = useState(() => searchParams.get('error') || '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (searchParams.has('error')) {
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  async function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') || '').trim()
    const password = String(formData.get('password') || '')

    const validationError = validateEmailPassword({
      email,
      password,
    })

    if (validationError) {
      setError(getAuthFormError(validationError))
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      const result = await authApi.login({ email, password })
      login(result)
      navigate('/home')
    } catch (err) {
      setError(getAuthFormError(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleGoogleLogin() {
    setError('')
    window.location.href = getGoogleAuthUrl()
  }

  return (
    <main className="login-page">
      <section className="login-main" aria-label="Sign in">
        <div className="login-visual" style={{ backgroundImage: `url(${loginImage})` }}>
          <div className="login-visual__copy">
            <h1>A small car.<br />A big obsession.</h1>
            <p>WELCOME TO THE COLLECTOR’S GARAGE</p>
          </div>
        </div>

        <div className="login-panel">
          <div className="login-form-wrap">
            <h2>Welcome back.</h2>
            <p className="login-intro">Sign in to your collector account.</p>

            <form className="login-form" noValidate onSubmit={handleSubmit}>
              <label htmlFor="login-email">Email address</label>
              <input id="login-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />

              <label htmlFor="login-password">Password</label>
              <input id="login-password" name="password" type="password" placeholder="Enter your password" autoComplete="current-password" required />

              <div className="login-options">
                <label className="login-remember">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>
                <Link to="/forgot-password">Forgot password?</Link>
              </div>

              <FormError message={error} />
              <button className="login-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <p className="login-signup">New here? <Link to="/register">Create an account</Link></p>
            <button className="login-google" type="button" onClick={handleGoogleLogin}>
              Continue with Google
            </button>
          </div>
        </div>
      </section>

    </main>
  )
}

export default Login
