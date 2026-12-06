import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import AuthVisual from '../components/common/AuthVisual.jsx'
import FormError from '../components/common/FormError.jsx'
import { getAuthFormError, validateEmail } from '../utils/authForm.js'
import { authApi } from '../services/service.js'
import './Login.css'

function ForgotPassword() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email') || '').trim()
    const validationError = validateEmail(email)
    if (validationError) {
      setError(getAuthFormError(validationError))
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      await authApi.forgotPassword({ email })
      navigate(`/verify-code?email=${encodeURIComponent(email)}`)
    } catch (err) {
      setError(getAuthFormError(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-main" aria-label="Forgot your password">
        <AuthVisual />

        <div className="login-panel">
          <div className="login-form-wrap">
            <h2>Forgot your password?</h2>
            <p className="login-intro">No worries. We&apos;ll send you a verification code.</p>

            <form className="login-form recovery-form" noValidate onSubmit={handleSubmit}>
              <label htmlFor="recovery-email">Email address</label>
              <input id="recovery-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
              <FormError message={error} />
              <button className="login-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Sending code...' : 'Send verification code'}
              </button>
            </form>

            <Link className="auth-back-link" to="/login">← Back to sign in</Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default ForgotPassword
