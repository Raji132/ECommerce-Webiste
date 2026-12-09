function FormError({ id, message, className = '' }) {
  if (!message) return null

  return (
    <p
      id={id}
      className={`form-error${className ? ` ${className}` : ''}`}
      role="alert"
    >
      {message}
    </p>
  )
}

export default FormError
