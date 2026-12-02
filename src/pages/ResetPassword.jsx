import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import loginImage from '../assets/images/login_logo.jpg'
import FormError from '../components/common/FormError.jsx'
import Modal from '../components/common/Modal.jsx'
import { getAuthFormError, validatePasswordReset } from '../utils/authForm.js'
import { authApi } from '../services/service.js'
import './Login.css'

function ResetPassword() {
  const location = useLocation()
  const navigate = useNavigate()
  const resetToken = location.state?.resetToken || ''
  const [error, setError] = useState('')
  const [popupError, setPopupError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const password = String(formData.get('password') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')

    if (!resetToken) {
      setError('Reset session expired. Please request a new verification code.')
      return
    }

    const validationError = validatePasswordReset({ password, confirmPassword })
    if (validationError) {
      setError(getAuthFormError(validationError))
      return
    }

    setError('')
    setPopupError('')
    setIsSubmitting(true)

    try {
      await authApi.resetPassword({ resetToken, password })
      setSuccess('Password updated! Redirecting to sign in...')
      setTimeout(() => navigate('/login'), 1200)
    } catch (err) {
      const msg = getAuthFormError(err)
      setError(msg)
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
    <main className="login-page">
      <section className="login-main" aria-label="Reset your password">
        <div className="login-visual" style={{ backgroundImage: `url(${loginImage})` }}>
          <div className="login-visual__copy">
            <h1>A small car.<br />A big obsession.</h1>
            <p>WELCOME TO THE COLLECTOR&apos;S GARAGE</p>
          </div>
        </div>

        <div className="login-panel">
          <div className="login-form-wrap">
            <h2>A fresh start.</h2>
            <p className="login-intro">Choose a strong password for your account.</p>

            <form className="login-form recovery-form" noValidate onSubmit={handleSubmit}>
              <label htmlFor="new-password">New password</label>
              <input id="new-password" name="password" type="password" autoComplete="new-password" minLength="8" required />

              <label htmlFor="confirm-password">Confirm password</label>
              <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength="8" required />

              <button className="login-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Resetting password...' : 'Reset password'}
              </button>
              <FormError message={error} />
              {success && (
                <p role="status" style={{ color: '#198038', fontSize: '0.8rem', fontWeight: 600, marginTop: '10px' }}>
                  {success}
                </p>
              )}
            </form>

            <Link className="auth-back-link" to="/login">← Back to sign in</Link>
          </div>
        </div>
      </section>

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
    </main>
  )
}

export default ResetPassword
