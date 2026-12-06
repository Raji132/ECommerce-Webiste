import { Fragment, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'
import { useStoreConfig } from '../../hooks/useStoreConfig.js'
import { catalogApi } from '../../services/service.js'
import { getErrorMessage } from '../../utils/errorHandler.js'
import { getHeroImage, normalizeCatalogProduct } from '../../utils/productCatalog.js'
import './Home.css'

function renderMultilineText(text) {
  return String(text || '')
    .split('\n')
    .map((line, idx) => (
      <Fragment key={idx}>
        {idx > 0 && <br />}
        {line}
      </Fragment>
    ))
}

function ProductGrid({ products }) {
  const { addToCart } = useCart()
  const [addedIds, setAddedIds] = useState({})

  function handleAddToCart(product) {
    addToCart(product, 1)
    setAddedIds((prev) => ({ ...prev, [product.id]: true }))
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }))
    }, 1200)
  }

  return (
    <div className="product-grid">
      {products.map((product, index) => {
        const isAdded = Boolean(addedIds[product.id])
        return (
          <article className="product-card" key={`${product.id}-${product.name}`}>
            <Link
              className="product-card__image"
              to={`/product_details/${product.id}`}
              aria-label={`View ${product.name}`}
            >
              <img src={product.image} alt={product.name} />
              {index === 0 && <span className="product-card__badge">NEW</span>}
            </Link>
            <div className="product-card__info">
              <div>
                <span className="product-card__brand">
                  {(product.brand || product.category || 'FEATURED').toUpperCase()}
                </span>
                <h3>
                  <Link to={`/product_details/${product.id}`}>{product.name}</Link>
                </h3>
                <strong>₹{Number(product.price || 0).toLocaleString('en-IN')}</strong>
              </div>
              <button
                type="button"
                className={isAdded ? 'is-added' : ''}
                onClick={() => handleAddToCart(product)}
                aria-label={`Add ${product.name} to bag`}
              >
                {isAdded ? '✓' : '+'}
              </button>
            </div>
          </article>
        )
      })}
    </div>
  )
}

function Home() {
  const [searchParams] = useSearchParams()
  const { branding, categories, industry, shopName } = useStoreConfig()
  const [fetchState, setFetchState] = useState({
    loadedKey: null,
    products: [],
    error: '',
  })

  const query = (searchParams.get('search') || '').trim()
  const requestKey = `${industry}`
  const loading = fetchState.loadedKey !== requestKey
  const products = fetchState.products
  const error = fetchState.error

  useEffect(() => {
    let active = true

    catalogApi
      .getProducts({ limit: 12 })
      .then((res) => {
        if (!active) return
        const items = Array.isArray(res?.items) ? res.items : []
        setFetchState({
          loadedKey: requestKey,
          products: items.map((item) => normalizeCatalogProduct(item, industry)),
          error: '',
        })
      })
      .catch((err) => {
        if (!active) return
        setFetchState({
          loadedKey: requestKey,
          products: [],
          error: getErrorMessage(err, 'Unable to load products right now.'),
        })
      })

    return () => {
      active = false
    }
  }, [industry, requestKey])

  const matchingProducts = products.filter((product) =>
    `${product.name} ${product.brand} ${product.category}`
      .toLocaleLowerCase()
      .includes(query.toLocaleLowerCase())
  )

  const arrivals = products.slice(0, 4)
  const favorites = products.length > 4 ? products.slice(4, 8) : [...products].reverse().slice(0, 4)
  const trustBadges =
    Array.isArray(branding?.trustBadges) && branding.trustBadges.length > 0
      ? branding.trustBadges
      : ['100% authentic', 'Secure checkout', 'Customer support']

  return (
    <main className="home-page">
      {query ? (
        <section className="home-section home-search-results" aria-live="polite">
          <div className="home-section__heading">
            <div>
              <p className="home-eyebrow">SEARCH</p>
              <h1>Results for “{query}”</h1>
            </div>
            <Link to="/home" className="home-text-link">Clear search</Link>
          </div>
          {matchingProducts.length ? (
            <ProductGrid products={matchingProducts} />
          ) : (
            <p className="home-search-empty">
              No products matched “{query}”. Try another product, brand, or category.
            </p>
          )}
        </section>
      ) : (
        <>
          <section className="home-hero">
            <div className="home-hero__copy">
              <p className="home-eyebrow">{branding?.heroEyebrow || shopName.toUpperCase()}</p>
              <h1>{renderMultilineText(branding?.heroTitle || 'Fresh picks.\nDelivered fast.')}</h1>
              <p className="home-hero__description">
                {branding?.heroDescription || 'Discover quality products curated for your everyday needs.'}
              </p>
              <Link className="home-button" to="/product_listing">
                {branding?.heroCtaLabel || 'Explore catalog'} <span aria-hidden="true">→</span>
              </Link>
            </div>
            <img
              className="home-hero__image"
              src={getHeroImage(branding)}
              alt={`${shopName} featured showcase`}
            />
            <div className="home-hero__index">01 <span /> 04</div>
          </section>

          <div className="home-trust" aria-label="Shopping benefits">
            {trustBadges.map((badge, index) => (
              <Fragment key={badge}>
                {index > 0 && <i aria-hidden="true" />}
                <span>{badge}</span>
              </Fragment>
            ))}
          </div>

          <section className="home-section home-categories">
            <div className="home-section__heading">
              <div>
                <p className="home-eyebrow">{branding?.categoriesEyebrow || 'CATEGORIES'}</p>
                <h2>{branding?.categoriesTitle || 'Explore our categories.'}</h2>
                <p>{branding?.categoriesSubtitle || 'Browse curated collections across our store.'}</p>
              </div>
              <Link to="/product_listing" className="home-text-link">
                View all <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="category-grid">
              {categories.map((category) => (
                <Link
                  className="category-tile"
                  to={`/product_listing?category=${encodeURIComponent(category.slug)}`}
                  key={category.slug}
                >
                  <span>{category.name.toUpperCase()}</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="home-section">
            <div className="home-section__heading">
              <div>
                <p className="home-eyebrow">JUST ARRIVED</p>
                <h2>Fresh in store.</h2>
              </div>
              <Link to="/product_listing" className="home-text-link">
                Shop all <span aria-hidden="true">→</span>
              </Link>
            </div>
            {error ? (
              <p className="home-search-empty" role="alert">{error}</p>
            ) : loading ? (
              <p className="home-search-empty">Loading products...</p>
            ) : arrivals.length > 0 ? (
              <ProductGrid products={arrivals} />
            ) : (
              <p className="home-search-empty">No products available yet.</p>
            )}
          </section>

          <section className="home-feature">
            <div>
              <p className="home-eyebrow">{branding?.featureEyebrow || 'QUALITY PROMISE'}</p>
              <h2>{renderMultilineText(branding?.featureTitle || 'Curated quality.\nBuilt for trust.')}</h2>
              <p>{branding?.featureDescription}</p>
            </div>
            <Link className="home-button home-button--dark" to="/how-it-works">
              Learn more <span aria-hidden="true">→</span>
            </Link>
          </section>

          <section className="home-section home-favorites">
            <div className="home-section__heading">
              <div>
                <p className="home-eyebrow">POPULAR PICKS</p>
                <h2>Customer favorites.</h2>
              </div>
              <Link to="/product_listing" className="home-text-link">
                Shop best sellers <span aria-hidden="true">→</span>
              </Link>
            </div>
            {favorites.length > 0 && <ProductGrid products={favorites} />}
          </section>
        </>
      )}
    </main>
  )
}

export default Home
