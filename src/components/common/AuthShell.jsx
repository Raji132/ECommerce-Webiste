import loginImage from '../../assets/images/login_logo.jpg'

function AuthShell({
  ariaLabel,
  title,
  subtitle,
  pageClassName = '',
  children,
}) {
  return (
    <main className={`login-page${pageClassName ? ` ${pageClassName}` : ''}`}>
      <section className="login-main" aria-label={ariaLabel}>
        <div
          className="login-visual"
          style={{ backgroundImage: `url(${loginImage})` }}
        >
          <div className="login-visual__copy">
            <h1>
              A small car.
              <br />
              A big obsession.
            </h1>
            <p>WELCOME TO THE COLLECTOR&apos;S GARAGE</p>
          </div>
        </div>

        <div className="login-panel">
          <div className="login-form-wrap">
            <h2>{title}</h2>
            <p className="login-intro">{subtitle}</p>
            {children}
          </div>
        </div>
      </section>
    </main>
  )
}

export default AuthShell
