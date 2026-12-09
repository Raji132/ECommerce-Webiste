import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { useWishlist } from '../../context/WishlistContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import './Header.css'

function Header() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { isLoggedIn, logout } = useAuth()
  const { wishlistCount } = useWishlist()
  const { cartCount } = useCart()

  const currentSearchParam = searchParams.get('q') || searchParams.get('search') || ''
  const [searchDraft, setSearchDraft] = useState({
    param: currentSearchParam,
    value: currentSearchParam,
  })
  const searchInputValue =
    searchDraft.param === currentSearchParam ? searchDraft.value : currentSearchParam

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
    setSearchDraft({ param: currentSearchParam, value: val })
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

  const brandParam = (searchParams.get('brand') || '').toLowerCase()
  const categoryParam = (searchParams.get('category') || '').toLowerCase()
  const sortParam = (searchParams.get('sort') || '').toLowerCase()
  const isSaleActive = searchParams.get('sale') === 'true'

  const shopNavLinks = [
    {
      label: 'Shop all',
      to: '/product_listing',
      isActive:
        isListingActive &&
        !brandParam &&
        !categoryParam &&
        !sortParam &&
        !isSaleActive,
    },
    {
      label: 'New arrivals',
      to: '/product_listing?sort=newest',
      isActive: isListingActive && sortParam === 'newest',
    },
    {
      label: 'Hot Wheels',
      to: '/product_listing?brand=Hot+Wheels',
      isActive: isListingActive && brandParam === 'hot wheels',
    },
    {
      label: 'Mini GT',
      to: '/product_listing?brand=Mini+GT',
      isActive: isListingActive && brandParam === 'mini gt',
    },
    {
      label: 'Matchbox',
      to: '/product_listing?brand=Matchbox',
      isActive: isListingActive && brandParam === 'matchbox',
    },
    {
      label: 'Collections',
      to: '/product_listing?category=Collections',
      isActive: isListingActive && categoryParam === 'collections',
    },
    {
      label: 'Accessories',
      to: '/product_listing?category=Accessories',
      isActive: isListingActive && categoryParam === 'accessories',
    },
  ]

  const isAccountActive = pathname.startsWith('/my-account')

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="site-header site-header--store">
      {/* Top Black Announcement Bar */}
      {!isAuthPage && (
        <div className="store-announcement-bar">
          <p className="store-announcement-bar__text">
            FOR THE LOVE OF SMALL CARS. Free shipping on orders ₹1,999+ &nbsp;•&nbsp; 100% authentic collectibles
          </p>
        </div>
      )}

      {/* Main Store Header */}
      <div className="store-header__top">
        <Link className="site-header__brand" to="/home" aria-label="Apex Collectibles home">
          <span className="site-header__brand-name">APEX</span>
          <span className="site-header__brand-caption">COLLECTIBLES</span>
        </Link>

        {!isAuthPage && (
          <form className="store-header__search" onSubmit={handleSearch} role="search">
            <input
              type="search"
              name="search"
              value={searchInputValue}
              onChange={handleInputChange}
              placeholder="Search cars, brands, castings and more"
              aria-label="Search cars, brands, castings and more"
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
            {shopNavLinks.map((item) => (
              <Link
                key={item.label}
                className={`site-header__link ${item.isActive ? 'is-active' : ''}`}
                to={item.to}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link className="store-header__sale" to="/product_listing?sale=true">SALE <span aria-hidden="true">↗</span></Link>
        </div>
      )}
    </header>
  )
}

export default Header
