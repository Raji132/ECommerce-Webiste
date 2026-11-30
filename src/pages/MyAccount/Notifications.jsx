import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Notifications.css'

const filters = ['All updates', 'Orders', 'New drops', 'Offers']

const notifications = [
  {
    id: 'order-shipped',
    category: 'Orders',
    title: 'Your order is on the move',
    description: 'Order #APX-10482 has shipped · 11 Nov, 09:30 AM',
    to: '/my-account/orders',
  },
  {
    id: 'new-drop',
    category: 'New drops',
    title: 'New drop: Japanese legends',
    description: 'The latest Mini GT collection just landed · 10 Nov',
    to: '/shop',
  },
  {
    id: 'payment-received',
    category: 'Orders',
    title: 'Payment received',
    description: 'UPI payment of ₹1,978 confirmed · 10 Nov',
    to: '/my-account/payment-methods',
  },
  {
    id: 'back-in-stock',
    category: 'Offers',
    title: 'Back in stock: Toyota Supra',
    description: 'Your wishlist favorite is available again · 09 Nov',
    to: '/my-account/wishlist',
  },
]

function Notifications() {
  const [activeFilter, setActiveFilter] = useState(filters[0])
  const visibleNotifications = notifications.filter((notification) =>
    activeFilter === 'All updates' || notification.category === activeFilter
  )

  return (
    <>
      <header className="account-heading notifications-heading">
        <h1>Your notifications.</h1>
        <p>Fresh drops, order updates and a little collector inspiration.</p>
      </header>

      <div className="notifications-filters" role="tablist" aria-label="Filter notifications">
        {filters.map((filter) => (
          <button
            aria-selected={activeFilter === filter}
            className={activeFilter === filter ? 'is-active' : ''}
            key={filter}
            onClick={() => setActiveFilter(filter)}
            role="tab"
            type="button"
          >
            {filter}
          </button>
        ))}
      </div>

      <section className="notifications-list" aria-label={activeFilter}>
        {visibleNotifications.map((notification) => (
          <article className="notifications-list__item" key={notification.id}>
            <div className="notifications-list__message">
              <h2>{notification.title}</h2>
              <p>{notification.description}</p>
            </div>
            <Link to={notification.to}>
              Read <span aria-hidden="true">→</span>
            </Link>
          </article>
        ))}
      </section>
    </>
  )
}

export default Notifications
