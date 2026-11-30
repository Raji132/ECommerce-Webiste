import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import './MyAccount.css'

const menuItems = [
  { label: 'Account', to: '/my-account', end: true, icon: 'M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5M9 21v-6h6v6' },
  { label: 'Profile', to: '/my-account/profile', icon: 'M20 21a8 8 0 0 0-16 0M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z' },
  { label: 'My orders', to: '/my-account/orders', icon: 'M5 5h14M5 12h14M5 19h14' },
  { label: 'Wishlist', to: '/my-account/wishlist', icon: 'M20.8 8.6c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z' },
  { label: 'Addresses', to: '/my-account/addresses', icon: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z' },
  { label: 'Payment methods', to: '/my-account/payment-methods', icon: 'M3 6h18v12H3zM3 10h18' },
  { label: 'Notifications', to: '/my-account/notifications', icon: 'M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4' },
  { label: 'Support', to: '/my-account/support', icon: 'M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z' },
]

const pageNames = {
  '/my-account': 'Account',
  '/my-account/profile': 'Profile',
  '/my-account/orders': 'My orders',
  '/my-account/orders/refunds': 'Refunds',
  '/my-account/orders/track': 'Order tracking',
  '/my-account/wishlist': 'Wishlist',
  '/my-account/addresses': 'Addresses',
  '/my-account/payment-methods': 'Payment methods',
  '/my-account/notifications': 'Notifications',
  '/my-account/support': 'Support',
}

function AccountLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const mobileMenuButtonRef = useRef(null)
  const mobileDrawerRef = useRef(null)
  const isInvoice = pathname.endsWith('/invoice')
  const isOrderDetails = /^\/my-account\/orders\/[^/]+$/.test(pathname)
  const isReorderPage = /^\/my-account\/orders\/[^/]+\/reorder$/.test(pathname)
  const isReturnsPage = /^\/my-account\/orders\/[^/]+\/returns$/.test(pathname)
  const currentPage = isInvoice
    ? 'Invoice'
    : pageNames[pathname] || (isReorderPage ? 'Reorder' : isReturnsPage ? 'Returns' : isOrderDetails ? 'Order details' : 'Account')
  const isOrdersPage = pathname === '/my-account/orders'
  const displayName = user?.name || user?.email?.split('@')[0] || 'Collector'
  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined

    const mobileMenuButton = mobileMenuButtonRef.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    mobileDrawerRef.current?.querySelector('.account-mobile-drawer__close')?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false)
        return
      }

      if (event.key !== 'Tab') return

      const focusableElements = mobileDrawerRef.current?.querySelectorAll(
        'a[href], button:not([disabled])'
      )
      if (!focusableElements?.length) return

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    const desktopViewport = window.matchMedia('(min-width: 48rem)')
    const handleViewportChange = (event) => {
      if (event.matches) setIsMobileMenuOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    desktopViewport.addEventListener('change', handleViewportChange)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      desktopViewport.removeEventListener('change', handleViewportChange)
      mobileMenuButton?.focus()
    }
  }, [isMobileMenuOpen])

  const handleSignOut = () => {
    logout()
    navigate('/login')
    setIsMobileMenuOpen(false)
  }

  return (
    <main className={`account-page${isOrdersPage ? ' account-page--orders' : ''}`}>
      <nav className="account-breadcrumb" aria-label="Breadcrumb">
        <Link to="/home">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/my-account">My account</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{currentPage}</span>
      </nav>

      <div className={`account-layout${isOrdersPage ? ' account-layout--orders' : ''}`}>
        <aside className="account-sidebar">
          <div className="account-sidebar__garage">
            <span>Your garage</span>
            <strong>{user ? (user.name || user.email) : ''}</strong>
          </div>
          <nav className="account-sidebar__menu" aria-label="My account">
            {menuItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `account-sidebar__link${isActive ? ' is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <button className="account-sidebar__signout" type="button" onClick={handleSignOut}>
            Sign out <span aria-hidden="true">↗</span>
          </button>
        </aside>

        <div className="account-mobile-menu">
          <button
            aria-controls="account-mobile-drawer"
            aria-expanded={isMobileMenuOpen}
            aria-label="Open My account menu"
            className="account-mobile-menu__trigger"
            onClick={() => setIsMobileMenuOpen(true)}
            ref={mobileMenuButtonRef}
            type="button"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span>{currentPage}</span>
            <span aria-hidden="true" className="account-mobile-menu__arrow">⌄</span>
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="account-mobile-drawer">
            <button
              aria-label="Close account menu"
              className="account-mobile-drawer__backdrop"
              onClick={() => setIsMobileMenuOpen(false)}
              tabIndex={-1}
              type="button"
            />
            <aside
              aria-labelledby="account-mobile-drawer-title"
              aria-modal="true"
              className="account-mobile-drawer__panel"
              id="account-mobile-drawer"
              ref={mobileDrawerRef}
              role="dialog"
            >
              <div className="account-mobile-drawer__header">
                <div className="account-mobile-drawer__identity">
                  <span aria-hidden="true" className="account-mobile-drawer__avatar">{initials || 'C'}</span>
                  <span className="account-mobile-drawer__identity-text">
                    <span id="account-mobile-drawer-title">Your garage</span>
                    <strong>{displayName}</strong>
                    {user?.email && <small>{user.email}</small>}
                  </span>
                </div>
                <button
                  aria-label="Close account menu"
                  className="account-mobile-drawer__close"
                  onClick={() => setIsMobileMenuOpen(false)}
                  type="button"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="m6 6 12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>

              <nav aria-label="My account" className="account-mobile-drawer__navigation">
                {menuItems.map((item) => (
                  <NavLink
                    className={({ isActive }) => `account-mobile-drawer__link${isActive ? ' is-active' : ''}`}
                    end={item.end}
                    key={item.to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    to={item.to}
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <path d={item.icon} />
                    </svg>
                    <span>{item.label}</span>
                    <span aria-hidden="true" className="account-mobile-drawer__arrow">›</span>
                  </NavLink>
                ))}
              </nav>

              <button
                className="account-mobile-drawer__signout"
                onClick={handleSignOut}
                type="button"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M10 17l5-5-5-5M15 12H3M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
                </svg>
                <span>Sign out</span>
              </button>
            </aside>
          </div>
        )}

        <section className="account-content">
          <Outlet />
        </section>
      </div>
    </main>
  )
}

export default AccountLayout
