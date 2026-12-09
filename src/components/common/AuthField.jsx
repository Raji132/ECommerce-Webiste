import FormError from './FormError.jsx'

function AuthField({
  id,
  name,
  label,
  type = 'text',
  placeholder,
  autoComplete,
  required = true,
  minLength,
  error = '',
  onChange,
}) {
  const errorId = error ? `${id}-error` : undefined

  return (
    <div className="auth-field">
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="auth-required" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        minLength={minLength}
        required={required}
        className={error ? 'is-invalid' : undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        onChange={onChange}
      />
      <FormError id={errorId} message={error} className="form-error--field" />
    </div>
  )
}

export default AuthField
