import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthField from '../components/common/AuthField.jsx'
import AuthShell from '../components/common/AuthShell.jsx'
import FormError from '../components/common/FormError.jsx'
import { getAuthFormError, validateEmail } from '../utils/authForm.js'
import { useAuthForm } from '../hooks/useAuthForm.js'
import { authApi } from '../services/service.js'
import './Login.css'

function ForgotPassword() {
  const navigate = useNavigate()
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
    const email = String(new FormData(event.currentTarget).get('email') || '').trim()
    const emailError = validateEmail(email)

    if (!validateFields(emailError ? { email: emailError } : {})) {
      return
    }

    setIsSubmitting(true)

    try {
      await authApi.forgotPassword({ email })
      navigate(`/verify-code?email=${encodeURIComponent(email)}`)
    } catch (err) {
      setFormError(getAuthFormError(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      ariaLabel="Forgot your password"
      title="Forgot your password?"
      subtitle="No worries. We'll send you a verification code."
    >
      <form className="login-form recovery-form" noValidate onSubmit={handleSubmit}>
        <AuthField
          id="recovery-email"
          name="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={fieldErrors.email}
          onChange={() => clearFieldError('email')}
        />

        <FormError message={formError} className="form-error--summary" />
        <button className="login-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending code...' : 'Send verification code'}
        </button>
      </form>

      <Link className="auth-back-link" to="/login">
        ← Back to sign in
      </Link>
    </AuthShell>
  )
}

export default ForgotPassword
