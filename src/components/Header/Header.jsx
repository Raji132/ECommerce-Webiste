import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { useStoreConfig } from '../../hooks/useStoreConfig.js'
import { useWishlist } from '../../context/WishlistContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import './Header.css'

function Header() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { isLoggedIn, logout } = useAuth()
  const { branding, categories, shopName } = useStoreConfig()
  const { wishlistCount } = useWishlist()
  const { cartCount } = useCart()

  const currentSearchParam = searchParams.get('q') || searchParams.get('search') || ''
  const [prevSearchParam, setPrevSearchParam] = useState(currentSearchParam)
  const [searchInputValue, setSearchInputValue] = useState(currentSearchParam)

  // Keep input synced when URL query changes
  if (currentSearchParam !== prevSearchParam) {
    setPrevSearchParam(currentSearchParam)
    setSearchInputValue(currentSearchParam)
  }

  const isAuthPage = [
    '/login',
    '/register',
    '/forgot-password',
    '/verify-code',
    '/reset-password',
    '/auth-success',
  ].includes(pathname)

  function handleSearch(event) {
    event.preventDefault()
    const trimmed = searchInputValue.trim()
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/product_listing')
  }

  function handleInputChange(event) {
    const val = event.target.value
    setSearchInputValue(val)
    if (val.trim() === '' && (pathname === '/search' || pathname === '/search_results')) {
      navigate('/product_listing')
    }
  }

  const isListingActive = [
    '/product_listing',
    '/product-listing',
    '/shop',
    '/services',
  ].includes(pathname)

  const activeCategorySlug = searchParams.get('category') || ''
  const isAccountActive = pathname.startsWith('/my-account')

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="site-header site-header--store">
      {/* Top Black Announcement Bar */}
      {!isAuthPage && branding?.announcementText && (
        <div className="store-announcement-bar">
          <p className="store-announcement-bar__text">{branding.announcementText}</p>
        </div>
      )}

      {/* Main Store Header */}
      <div className="store-header__top">
        <Link
          className="site-header__brand"
          to={isLoggedIn ? '/home' : '/login'}
          aria-label={`${shopName} home`}
        >
          <span className="site-header__brand-name">{branding?.brandName || 'APEX'}</span>
          <span className="site-header__brand-caption">
            {branding?.brandCaption || 'STORE'}
          </span>
        </Link>

        {!isAuthPage && (
          <form className="store-header__search" onSubmit={handleSearch} role="search">
            <input
              type="search"
              name="search"
              value={searchInputValue}
              onChange={handleInputChange}
              placeholder={branding?.searchPlaceholder || 'Search products, brands and more'}
              aria-label={branding?.searchPlaceholder || 'Search products, brands and more'}
            />
            <button type="submit" aria-label="Search">⌕</button>
          </form>
        )}

        {!isAuthPage && (
          <div className="site-header__actions" aria-label="Account links">
            {isLoggedIn ? (
              <>
                <Link to="/my-account" className={isAccountActive ? 'is-active' : ''}>
                  Account
                </Link>
                <Link to="/wishlist" className={pathname === '/wishlist' ? 'is-active' : ''}>
                  <span aria-hidden="true">♡</span> Wishlist {wishlistCount > 0 ? `(${wishlistCount})` : ''}
                </Link>
                <Link to="/cart" className={pathname === '/cart' || pathname === '/bag' ? 'is-active' : ''}>
                  Bag ({cartCount})
                </Link>
                <button
                  type="button"
                  className="site-header__logout"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login">Account</Link>
            )}
          </div>
        )}
      </div>

      {/* Categories & Navigation Bottom Bar */}
      {!isAuthPage && (
        <div className="store-header__bottom">
          <nav className="site-header__navigation" aria-label="Shop navigation">
            <Link
              className={`site-header__link ${isListingActive && !activeCategorySlug ? 'is-active' : ''}`}
              to="/product_listing"
            >
              Shop all
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                className={`site-header__link ${activeCategorySlug === cat.slug ? 'is-active' : ''}`}
                to={`/product_listing?category=${encodeURIComponent(cat.slug)}`}
              >
                {cat.name}
              </Link>
            ))}
          </nav>
          <Link className="store-header__sale" to="/product_listing">
            {branding?.saleLabel || 'SALE'} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      )}
    </header>
  )
}

export default Header
