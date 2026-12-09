const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const AUTH_PATHS = new Set([
  '/login',
  '/register',
  '/forgot-password',
  '/verify-code',
  '/reset-password',
  '/auth-success',
])

export function validateLoginFields({ email, password }) {
  const errors = {}
  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError
  if (!password) errors.password = 'Enter your password.'
  return errors
}

export function validateRegisterFields({ name, email, phone, password, consent }) {
  const errors = {}
  const trimmedName = String(name || '').trim()
  if (!trimmedName) {
    errors.name = 'Enter your full name.'
  } else if (trimmedName.length < 2) {
    errors.name = 'Use at least 2 characters for your full name.'
  }

  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError

  const phoneDigits = String(phone || '').replace(/\D/g, '')
  if (!phoneDigits) {
    errors.phone = 'Enter your phone number.'
  } else if (!/^[0-9]{10,15}$/.test(phoneDigits)) {
    errors.phone = 'Enter a valid 10 to 15 digit phone number.'
  }

  if (!password) {
    errors.password = 'Enter a password.'
  } else if (String(password).length < 8) {
    errors.password = 'Use at least 8 characters for your password.'
  }

  if (!consent) {
    errors.consent = 'Please agree to the terms and privacy policy.'
  }

  return errors
}

export function validateResetPasswordFields({ password, confirmPassword }) {
  const errors = {}
  if (!password) {
    errors.password = 'Enter a new password.'
  } else if (String(password).length < 8) {
    errors.password = 'Use at least 8 characters for your password.'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your new password.'
  } else if (password && password !== confirmPassword) {
    errors.confirmPassword = 'Your passwords do not match.'
  }

  return errors
}

export function hasFieldErrors(errors) {
  return Object.values(errors || {}).some(Boolean)
}

export function validateEmailPassword({ email, password }) {
  const errors = validateLoginFields({ email, password })
  return errors.email || errors.password || ''
}

export function validateEmail(email) {
  const normalizedEmail = String(email || '').trim()
  if (!normalizedEmail) return 'Enter your email address.'
  if (!EMAIL_PATTERN.test(normalizedEmail)) return 'Enter a valid email address.'
  return ''
}

export function validateRegistration({ name, email, phone, password, consent }) {
  const errors = validateRegisterFields({ name, email, phone, password, consent })
  return errors.name || errors.email || errors.phone || errors.password || errors.consent || ''
}

export function validateVerificationCode(digits) {
  return Array.isArray(digits) && digits.length === 6 && digits.every((digit) => /^\d$/.test(digit))
    ? ''
    : 'Enter the 6-digit verification code.'
}

export function validatePasswordReset({ password, confirmPassword }) {
  const errors = validateResetPasswordFields({ password, confirmPassword })
  return errors.password || errors.confirmPassword || ''
}

export function getAuthFormError(error) {
  if (typeof error === 'string') return error
  if (error instanceof Error && error.message) return error.message
  return 'Something went wrong. Please try again.'
}
