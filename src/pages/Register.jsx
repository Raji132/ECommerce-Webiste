import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthField from '../components/common/AuthField.jsx'
import AuthShell from '../components/common/AuthShell.jsx'
import FormError from '../components/common/FormError.jsx'
import { getAuthFormError, validateRegisterFields } from '../utils/authForm.js'
import { useAuth } from '../hooks/useAuth.js'
import { useAuthForm } from '../hooks/useAuthForm.js'
import { authApi } from '../services/service.js'
import './Login.css'

function Register() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const {
    fieldErrors,
    formError,
    setFormError,
    clearFieldError,
    validateFields,
  } = useAuthForm()
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') || '').trim()
    const email = String(form.get('email') || '').trim()
    const phone = String(form.get('phone') || '').trim()
    const password = String(form.get('password') || '')
    const consent = form.get('consent')

    if (!validateFields(validateRegisterFields({ name, email, phone, password, consent }))) {
      return
    }

    setIsSubmitting(true)

    try {
      const result = await authApi.register({ name, email, phone, password })
      login(result)
      navigate('/home')
    } catch (err) {
      setFormError(getAuthFormError(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      ariaLabel="Create your account"
      title="Start your collection."
      subtitle="Join a community that gets your obsession."
      pageClassName="register-page"
    >
      <form className="login-form register-form" noValidate onSubmit={handleSubmit}>
        <AuthField
          id="register-name"
          name="name"
          label="Full name"
          type="text"
          placeholder="Your full name"
          autoComplete="name"
          error={fieldErrors.name}
          onChange={() => clearFieldError('name')}
        />

        <AuthField
          id="register-email"
          name="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={fieldErrors.email}
          onChange={() => clearFieldError('email')}
        />

        <AuthField
          id="register-phone"
          name="phone"
          label="Phone number"
          type="tel"
          placeholder="9876543210"
          autoComplete="tel"
          error={fieldErrors.phone}
          onChange={() => clearFieldError('phone')}
        />

        <AuthField
          id="register-password"
          name="password"
          label="Password"
          type="password"
          placeholder="Create a password"
          autoComplete="new-password"
          minLength={8}
          error={fieldErrors.password}
          onChange={() => clearFieldError('password')}
        />

        <div className="auth-consent-field">
          <label className="register-consent">
            <input
              type="checkbox"
              name="consent"
              aria-invalid={Boolean(fieldErrors.consent)}
              aria-describedby={fieldErrors.consent ? 'register-consent-error' : undefined}
              onChange={() => clearFieldError('consent')}
            />
            <span>
              I agree to the <a href="#terms">terms</a> and{' '}
              <a href="#privacy">privacy policy</a>.
              <span className="auth-required" aria-hidden="true"> *</span>
            </span>
          </label>
          <FormError
            id={fieldErrors.consent ? 'register-consent-error' : undefined}
            message={fieldErrors.consent}
            className="form-error--field"
          />
        </div>

        <FormError message={formError} className="form-error--summary" />
        <button className="login-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="login-signup">
        Already a collector? <Link to="/login">Sign in</Link>
      </p>
    </AuthShell>
  )
}

export default Register
