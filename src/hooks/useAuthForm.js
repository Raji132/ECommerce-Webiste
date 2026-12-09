import { useCallback, useState } from 'react'
import { hasFieldErrors } from '../utils/authForm.js'

export function useAuthForm(initialFormError = '') {
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(initialFormError)

  const clearFieldError = useCallback((field) => {
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: '' } : prev))
    setFormError('')
  }, [])

  const validateFields = useCallback((errors) => {
    if (hasFieldErrors(errors)) {
      setFieldErrors(errors)
      setFormError('')
      return false
    }
    setFieldErrors({})
    setFormError('')
    return true
  }, [])

  return {
    fieldErrors,
    formError,
    setFormError,
    clearFieldError,
    validateFields,
  }
}

export default useAuthForm
