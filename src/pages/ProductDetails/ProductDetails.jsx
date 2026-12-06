import { useState, useEffect, useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useWishlist } from '../../context/WishlistContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useStoreConfig } from '../../hooks/useStoreConfig.js'
import { catalogApi } from '../../services/service.js'
import { getErrorMessage } from '../../utils/errorHandler.js'
import {
  formatAttributeDisplayValue,
  formatUnitSummary,
  normalizeCatalogProduct,
} from '../../utils/productCatalog.js'
import './ProductDetails.css'

function ProductDetails() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { addToCart } = useCart()
  const { productAttributeSchema, branding, industry, shopName } = useStoreConfig()

  const productParam = id || searchParams.get('id') || '1'

  const [fetchState, setFetchState] = useState({
    loadedKey: null,
    product: null,
    relatedProducts: [],
    error: '',
  })
  const [prevParam, setPrevParam] = useState(productParam)
  const [quantity, setQuantity] = useState(1)
  const [selectedThumb, setSelectedThumb] = useState(0)
  const [activeTab, setActiveTab] = useState('details')
  const [addedNotice, setAddedNotice] = useState(false)
  const [zoomStyle, setZoomStyle] = useState({})

  if (productParam !== prevParam) {
    setPrevParam(productParam)
    setQuantity(1)
    setSelectedThumb(0)
    setAddedNotice(false)
  }

  const requestKey = `${productParam}::${industry}`
  const loading = fetchState.loadedKey !== requestKey
  const product = fetchState.product
  const relatedProducts = fetchState.relatedProducts
  const error = fetchState.error

  useEffect(() => {
    let active = true
    window.scrollTo({ top: 0, behavior: 'smooth' })

    catalogApi
      .getProductById(productParam)
      .then((res) => {
        if (!active) return
        const related = Array.isArray(res?.relatedProducts)
          ? res.relatedProducts.map((item) => normalizeCatalogProduct(item, industry))
          : []
        setFetchState({
          loadedKey: requestKey,
          product: normalizeCatalogProduct(res, industry),
          relatedProducts: related,
          error: '',
        })
      })
      .catch((err) => {
        if (!active) return
        setFetchState({
          loadedKey: requestKey,
          product: null,
          relatedProducts: [],
          error: getErrorMessage(err, 'Unable to load product details.'),
        })
      })

    return () => {
      active = false
    }
  }, [productParam, industry, requestKey])

  const specificationRows = useMemo(() => {
    if (!product) return []
    const rows = []
    if (product.brand) rows.push({ label: 'Brand', value: product.brand })
    if (product.category) rows.push({ label: 'Category', value: product.category })
    const unitLabel = formatUnitSummary(product)
    if (unitLabel) rows.push({ label: 'Pack / Unit', value: unitLabel })

    const attrs = product.attributes || {}
    const seenKeys = new Set()

    ;(productAttributeSchema || []).forEach((schemaField) => {
      const val = formatAttributeDisplayValue(attrs[schemaField.key])
      if (val) {
        rows.push({ label: schemaField.label, value: val })
        seenKeys.add(schemaField.key)
      }
    })

    Object.entries(attrs).forEach(([key, rawVal]) => {
      if (seenKeys.has(key)) return
      const val = formatAttributeDisplayValue(rawVal)
      if (val) {
        rows.push({ label: key, value: val })
      }
    })

    return rows
  }, [product, productAttributeSchema])

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - left) / width) * 100
    const y = ((e.clientY - top) / height) * 100
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(1.5)',
    })
  }

  const handleMouseLeave = () => {
    setZoomStyle({
      transformOrigin: 'center center',
      transform: 'scale(1)',
    })
  }

  if (loading) {
    return (
      <main className="product-details-page">
        <div className="product-details-container">
          <p>Loading product details...</p>
        </div>
      </main>
    )
  }

  if (error || !product) {
    return (
      <main className="product-details-page">
        <div className="product-details-container">
          <p role="alert">{error || 'Product not found.'}</p>
          <Link to="/product_listing">← Back to catalog</Link>
        </div>
      </main>
    )
  }

  const isSaved = isWishlisted(product.id)
  const thumbnails = [product.image, product.image, product.image, product.image]
  const trustBadges =
    Array.isArray(branding?.trustBadges) && branding.trustBadges.length > 0
      ? branding.trustBadges
      : ['100% genuine', 'Secure payment', 'Safe packaging']

  const handleAddToCart = () => {
    addToCart(product, quantity)
    setAddedNotice(true)
    setTimeout(() => setAddedNotice(false), 2000)
  }

  return (
    <main className="product-details-page">
      <div className="product-details-container">
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/home">Home</Link>
          <span className="pd-breadcrumb__divider">/</span>
          <Link to="/product_listing">
            {product.category || product.brand || 'Catalog'}
          </Link>
          <span className="pd-breadcrumb__divider">/</span>
          <span className="pd-breadcrumb__current">{product.name}</span>
        </nav>

        <section className="pd-hero" aria-label="Product display and purchasing options">
          <div className="pd-gallery">
            <div
              className="pd-gallery__main"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              <img
                src={thumbnails[selectedThumb]}
                alt={product.name}
                style={zoomStyle}
                className="pd-gallery__main-img"
              />
              <span className="pd-gallery__zoom-hint" aria-hidden="true">
                <span className="pd-gallery__zoom-icon">⌕</span> Hover to zoom
              </span>
            </div>

            <div className="pd-thumbnails" role="tablist" aria-label="Product image thumbnails">
              {thumbnails.map((thumb, index) => (
                <button
                  type="button"
                  key={index}
                  className={`pd-thumbnail-btn ${selectedThumb === index ? 'is-active' : ''}`}
                  onClick={() => setSelectedThumb(index)}
                  aria-label={`View image angle ${index + 1}`}
                >
                  <img src={thumb} alt={`Thumbnail ${index + 1}`} />
                </button>
              ))}
            </div>
          </div>

          <div className="pd-info">
            <div className="pd-info__tag">{product.brandTag}</div>
            <h1 className="pd-info__title">{product.name}</h1>
            {product.subDetails && (
              <p className="pd-info__subtitle">{product.subDetails}</p>
            )}

            <div className="pd-info__rating">
              <span className="pd-info__stars" aria-label={`Rating: ${product.rating} stars`}>
                ★★★★★
              </span>
              <span className="pd-info__rating-text">
                {product.rating} | 5 &nbsp;·&nbsp; {product.reviewsCount} reviews
              </span>
            </div>

            <div className="pd-price-block">
              <div className="pd-price-row">
                <span className="pd-price-current">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.originalPrice > product.price && (
                  <span className="pd-price-original">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
                {product.discount && (
                  <span className="pd-discount-badge">{product.discount}</span>
                )}
              </div>
              <span className="pd-price-tax-note">Inclusive of all taxes</span>
            </div>

            <div className="pd-stock">
              <span className="pd-stock__dot" aria-hidden="true" />
              <span className="pd-stock__text">
                {product.inStock
                  ? `In stock (${product.stockCount} available)`
                  : 'Currently out of stock'}
              </span>
            </div>

            <p className="pd-description">{product.description}</p>

            <div className="pd-purchase-row">
              <div className="pd-quantity" aria-label="Quantity selector">
                <button
                  type="button"
                  className="pd-qty-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="pd-qty-value">{quantity}</span>
                <button
                  type="button"
                  className="pd-qty-btn"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.stockCount), q + 1))
                  }
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className={`pd-add-to-cart-btn ${addedNotice ? 'is-added' : ''}`}
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                {addedNotice ? '✓ Added to bag' : 'Add to cart'}
              </button>
            </div>

            <button
              type="button"
              className="pd-buy-now-btn"
              onClick={handleAddToCart}
              disabled={!product.inStock}
            >
              Buy now
            </button>

            <div className="pd-actions-row">
              <button
                type="button"
                className="pd-action-link"
                onClick={() => toggleWishlist(product)}
              >
                <span className="pd-heart-icon">{isSaved ? '♥' : '♡'}</span>
                <span>{isSaved ? 'Added to wishlist' : 'Add to wishlist'}</span>
              </button>
              <span className="pd-actions-divider">·</span>
              <button
                type="button"
                className="pd-action-link"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.href)
                  }
                }}
              >
                Share <span aria-hidden="true">↗</span>
              </button>
            </div>

            <div className="pd-trust-row" aria-label="Guarantees">
              {trustBadges.map((badge, idx) => (
                <span key={badge}>
                  {idx > 0 && <span className="pd-trust-dot"> · </span>}
                  ✓ {badge}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="pd-tabs-section" aria-label="Specifications and details">
          <div className="pd-tab-headers" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'details'}
              className={`pd-tab-header ${activeTab === 'details' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('details')}
            >
              Details &amp; specifications
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'shipping'}
              className={`pd-tab-header ${activeTab === 'shipping' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('shipping')}
            >
              Shipping &amp; returns
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reviews'}
              className={`pd-tab-header ${activeTab === 'reviews' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              Reviews ({product.reviewsCount})
            </button>
          </div>

          <div className="pd-tab-content">
            {activeTab === 'details' && (
              <div className="pd-details-grid">
                <div className="pd-spec-table">
                  {specificationRows.map((row) => (
                    <div className="pd-spec-row" key={row.label}>
                      <span className="pd-spec-label">{row.label}</span>
                      <span className="pd-spec-value">{row.value}</span>
                    </div>
                  ))}
                </div>

                <div className="pd-testimonial">
                  <h3 className="pd-testimonial__heading">
                    Quality checked by {shopName}.
                  </h3>
                  <blockquote className="pd-testimonial__quote">
                    {branding?.subTagline ||
                      'Every item is verified, hygienically packed, and dispatched directly from our store inventory.'}
                  </blockquote>
                  <div className="pd-testimonial__author">
                    <span className="pd-testimonial__stars">★★★★★</span>
                    <span>{shopName} Quality Guarantee</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="pd-shipping-content">
                <h3>Delivery &amp; Packaging Promise</h3>
                <p>
                  All orders from {shopName} are packed carefully with tamper-evident seals and dispatched swiftly to preserve product quality.
                </p>
                <ul>
                  <li><strong>Fast local &amp; standard shipping:</strong> Reliable doorstep delivery.</li>
                  <li><strong>Quality guarantee:</strong> Easy replacement for damaged or incorrect items.</li>
                  <li><strong>Support:</strong> Reach out anytime via My Account → Support.</li>
                </ul>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="pd-reviews-content">
                <div className="pd-reviews-summary">
                  <span className="pd-reviews-big">{product.rating}</span>
                  <div>
                    <div className="pd-testimonial__stars">★★★★★</div>
                    <p>Based on {product.reviewsCount} verified customer ratings</p>
                  </div>
                </div>
                {Array.isArray(product.reviews) && product.reviews.length > 0 ? (
                  product.reviews.map((rev) => (
                    <div key={rev.id} style={{ marginTop: '12px' }}>
                      <blockquote className="pd-testimonial__quote">
                        “{rev.comment || rev.title}”
                      </blockquote>
                      <p className="pd-testimonial__author">
                        <span>{rev.author}</span>
                      </p>
                    </div>
                  ))
                ) : (
                  <p style={{ marginTop: '12px', color: '#6b7276' }}>
                    No written reviews yet for this product.
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className="pd-related" aria-label="Related products">
            <h2 className="pd-related__title">You may also like.</h2>
            <div className="pd-related__grid">
              {relatedProducts.map((item) => (
                <article className="pd-related-card" key={item.id}>
                  <div className="pd-related-card__media">
                    <Link
                      to={`/product_details/${item.id}`}
                      aria-label={`View ${item.name}`}
                    >
                      <img src={item.image} alt={item.name} loading="lazy" />
                    </Link>
                    <button
                      type="button"
                      className="pd-related-card__wishlist"
                      onClick={() => toggleWishlist(item)}
                      aria-label={
                        isWishlisted(item.id)
                          ? `Remove ${item.name} from wishlist`
                          : `Add ${item.name} to wishlist`
                      }
                    >
                      {isWishlisted(item.id) ? '♥' : '♡'}
                    </button>
                  </div>

                  <div className="pd-related-card__body">
                    <div className="pd-related-card__tag">{item.brandTag}</div>
                    <h3 className="pd-related-card__title">
                      <Link to={`/product_details/${item.id}`}>{item.name}</Link>
                    </h3>
                    <div className="pd-related-card__meta">
                      <span>★ {item.rating}</span>
                      <span>•</span>
                      <span>{item.inStock ? 'In stock' : 'Out of stock'}</span>
                    </div>
                    <div className="pd-related-card__footer">
                      <span className="pd-related-card__price">
                        ₹{item.price.toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        className="pd-related-card__add"
                        onClick={() => addToCart(item, 1)}
                        aria-label={`Add ${item.name} to cart`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

export default ProductDetails
