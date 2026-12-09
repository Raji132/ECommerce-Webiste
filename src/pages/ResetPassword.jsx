import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthField from '../components/common/AuthField.jsx'
import AuthShell from '../components/common/AuthShell.jsx'
import FormError from '../components/common/FormError.jsx'
import Modal from '../components/common/Modal.jsx'
import { getAuthFormError, validateResetPasswordFields } from '../utils/authForm.js'
import { useAuthForm } from '../hooks/useAuthForm.js'
import { authApi } from '../services/service.js'
import './Login.css'

function ResetPassword() {
  const location = useLocation()
  const navigate = useNavigate()
  const resetToken = location.state?.resetToken || ''
  const {
    fieldErrors,
    formError,
    setFormError,
    clearFieldError,
    validateFields,
  } = useAuthForm()
  const [popupError, setPopupError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const password = String(formData.get('password') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')

    if (!resetToken) {
      setFormError('Reset session expired. Please request a new verification code.')
      return
    }

    if (!validateFields(validateResetPasswordFields({ password, confirmPassword }))) {
      return
    }

    setPopupError('')
    setIsSubmitting(true)

    try {
      await authApi.resetPassword({ resetToken, password })
      setSuccess('Password updated! Redirecting to sign in...')
      setTimeout(() => navigate('/login'), 1200)
    } catch (err) {
      const msg = getAuthFormError(err)
      setFormError(msg)
      if (
        msg.toLowerCase().includes('old password') ||
        msg.toLowerCase().includes('same')
      ) {
        setPopupError(msg)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      ariaLabel="Reset your password"
      title="A fresh start."
      subtitle="Choose a strong password for your account."
    >
      <form className="login-form recovery-form" noValidate onSubmit={handleSubmit}>
        <AuthField
          id="new-password"
          name="password"
          label="New password"
          type="password"
          placeholder="Create a new password"
          autoComplete="new-password"
          minLength={8}
          error={fieldErrors.password}
          onChange={() => clearFieldError('password')}
        />

        <AuthField
          id="confirm-password"
          name="confirmPassword"
          label="Confirm password"
          type="password"
          placeholder="Confirm your new password"
          autoComplete="new-password"
          minLength={8}
          error={fieldErrors.confirmPassword}
          onChange={() => clearFieldError('confirmPassword')}
        />

        <FormError message={formError} className="form-error--summary" />
        {success && (
          <p role="status" className="form-success">
            {success}
          </p>
        )}
        <button className="login-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Resetting password...' : 'Reset password'}
        </button>
      </form>

      <Link className="auth-back-link" to="/login">
        ← Back to sign in
      </Link>

      <Modal
        isOpen={Boolean(popupError)}
        title="Choose a different password"
        onClose={() => setPopupError('')}
      >
        <p style={{ margin: '0 0 18px', fontSize: '0.9rem', color: '#4b5256', lineHeight: 1.5 }}>
          {popupError}
        </p>
        <button
          type="button"
          className="login-submit"
          style={{ width: '100%' }}
          onClick={() => setPopupError('')}
        >
          Okay, got it
        </button>
      </Modal>
    </AuthShell>
  )
}

export default ResetPassword
