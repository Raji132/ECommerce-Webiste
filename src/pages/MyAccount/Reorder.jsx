import { useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'
import { getOrder } from './orderData.js'
import './AccountTransactions.css'

function formatPrice(amount) {
  return `₹${amount.toLocaleString('en-IN')}`
}

function Reorder() {
  const { orderId } = useParams()
  const [searchParams] = useSearchParams()
  const { addToCart } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [addedToCart, setAddedToCart] = useState(false)
  const order = getOrder(orderId)
  const itemIndex = Number(searchParams.get('item') || 0)
  const item = Number.isInteger(itemIndex) ? order?.items[itemIndex] : null

  if (!order || !item) return <Navigate to="/my-account/orders" replace />

  const unitPrice = Number(item.price.replace(/[^\d]/g, ''))
  const itemTotal = unitPrice * quantity
  const shipping = 99
  const canReorder = item.inStock && Number.isFinite(unitPrice) && unitPrice > 0

  const handleAddToCart = () => {
    if (!canReorder) return
    addToCart({
      id: item.id,
      name: item.name,
      brand: item.brand,
      subDetails: `${item.brand} · ${item.color} · ${item.scale}`,
      price: unitPrice,
      image: item.image,
    }, quantity)
    setAddedToCart(true)
  }

  return (
    <>
      <header className="account-heading transaction-heading">
        <h1>Bring back a favorite.</h1>
        <p>Reorder the collectibles you love, while they&apos;re in stock.</p>
      </header>

      <section className="reorder-product" aria-label="Product to reorder">
        <div className="reorder-product__image">
          <img src={item.image} alt={item.name} />
        </div>
        <div className="reorder-product__details">
          <h2>{item.name}</h2>
          <p>{item.brand} · {item.color} · {item.scale}</p>
          <strong>{item.price} <span aria-hidden="true">•</span> {canReorder ? 'In stock' : 'Currently unavailable'}</strong>
          <div className="reorder-quantity" aria-label="Quantity">
            <button
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
              type="button"
            >
              −
            </button>
            <span aria-live="polite">{quantity}</span>
            <button
              aria-label="Increase quantity"
              onClick={() => setQuantity((current) => current + 1)}
              type="button"
            >
              +
            </button>
          </div>
        </div>
        <p className="reorder-product__original">
          Original order #{order.id} · {order.placed}
        </p>
      </section>

      <div className="reorder-totals" aria-label="Order estimate">
        <p>Item total {formatPrice(itemTotal)} <span>+</span> Shipping {formatPrice(shipping)} <span>=</span> <strong>{formatPrice(itemTotal + shipping)}</strong></p>
      </div>

      <div className="transaction-actions">
        <button
          className="transaction-button"
          disabled={!canReorder}
          onClick={handleAddToCart}
          type="button"
        >
          {addedToCart ? 'Added to cart ✓' : 'Add to cart again'}
        </button>
        {addedToCart && <Link className="transaction-secondary-link" to="/cart">View your bag</Link>}
      </div>
      <p className="reorder-note">Current pricing and availability apply to your new order.</p>
    </>
  )
}

export default Reorder
