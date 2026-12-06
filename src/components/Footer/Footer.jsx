import { Link, useLocation } from 'react-router-dom'
import { useStoreConfig } from '../../hooks/useStoreConfig.js'
import './Footer.css'

function Footer() {
  const { pathname } = useLocation()
  const { branding, categories, shopName } = useStoreConfig()
  const year = new Date().getFullYear()

  const brandName = branding?.brandName || 'APEX'
  const brandCaption = branding?.brandCaption || 'STORE'
  const trustLine = Array.isArray(branding?.trustBadges) && branding.trustBadges.length
    ? branding.trustBadges.join(' · ')
    : '100% authentic · Secure checkout · Customer support'

  const isMinimalFooter = [
    '/login',
    '/register',
    '/forgot-password',
    '/verify-code',
    '/reset-password',
    '/auth-success',
    '/cart',
    '/bag',
    '/add_to_cart',
    '/add-to-cart',
    '/checkout',
    '/checkout/card',
    '/checkout-card',
    '/checkout/cod',
    '/checkout-cod',
    '/order-confirmation',
    '/order_confirmation',
  ].includes(pathname) || pathname.startsWith('/my-account')

  if (isMinimalFooter) {
    return (
      <footer className="site-footer">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <strong>{brandName}&nbsp; / &nbsp;{brandCaption}</strong>
            <span>© {year} {shopName}. All rights reserved.</span>
          </div>
          <div className="site-footer__details">
            <p>{trustLine}</p>
          </div>
        </div>
      </footer>
    )
  }

  const exploreCategories = categories.slice(0, 3)

  return (
    <footer className="site-footer site-footer--home">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <strong className="home-footer__logo">{brandName}</strong>
          <span className="home-footer__tagline">{branding?.tagline}</span>
          <span>{branding?.subTagline}</span>
        </div>

        <div className="home-footer-columns">
          <section>
            <h2>EXPLORE</h2>
            {exploreCategories.length > 0 ? (
              exploreCategories.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/product_listing?category=${encodeURIComponent(cat.slug)}`}
                >
                  {cat.name}
                </Link>
              ))
            ) : (
              <>
                <Link to="/product_listing">Shop all</Link>
                <Link to="/product_listing">New arrivals</Link>
                <Link to="/product_listing">Best sellers</Link>
              </>
            )}
          </section>
          <section>
            <h2>HELP</h2>
            <Link to="/how-it-works">Shipping &amp; delivery</Link>
            <Link to="/how-it-works">Returns &amp; refunds</Link>
            <Link to="/how-it-works">Contact us</Link>
          </section>
          <section>
            <h2>STAY IN THE LOOP</h2>
            <p>New updates &amp; offers.<br />Your email address.</p>
            <form className="home-footer__subscribe" onSubmit={(event) => event.preventDefault()}>
              <label className="visually-hidden" htmlFor="footer-email">Your email address</label>
              <input id="footer-email" type="email" placeholder="Your email address" required />
              <button type="submit" aria-label="Subscribe">→</button>
            </form>
          </section>
        </div>

        <div className="home-footer__bottom">
          <span>© {year} {shopName}</span>
          <i aria-hidden="true">·</i>
          <Link to="/home">Privacy policy</Link>
          <i aria-hidden="true">·</i>
          <Link to="/home">Terms of service</Link>
        </div>
      </div>
    </footer>
  )
}

export default Footer
