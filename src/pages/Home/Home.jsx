import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'
import { catalogApi } from '../../services/service.js'
import {
  DEFAULT_ARRIVALS,
  DEFAULT_BRANDS,
  DEFAULT_FAVORITES,
  extractList,
  normalizeBrand,
  normalizeProduct,
} from '../../utils/catalog.js'
import loginImage from '../../assets/images/login_logo.jpg'
import './Home.css'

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
              <img
                src={product.image || loginImage}
                alt={product.name}
                style={{
                  objectPosition: product.position
                    ? `${product.position} center`
                    : 'center',
                }}
                onError={(event) => {
                  event.currentTarget.src = loginImage
                }}
              />
              {index === 0 && <span className="product-card__badge">NEW DROP</span>}
            </Link>
            <div className="product-card__info">
              <div>
                <span className="product-card__brand">{product.brand}</span>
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
  const query = (searchParams.get('search') || '').trim()

  const [brands, setBrands] = useState(DEFAULT_BRANDS)
  const [arrivals, setArrivals] = useState(DEFAULT_ARRIVALS)
  const [favorites, setFavorites] = useState(DEFAULT_FAVORITES)
  const [searchResult, setSearchResult] = useState({ query: '', items: [] })

  // Fetch homepage catalog sections from backend APIs
  useEffect(() => {
    let active = true

    Promise.allSettled([
      catalogApi.getBrands(),
      catalogApi.getProducts({ sort: 'newest', limit: 4 }),
      catalogApi.getProducts({ sort: 'popular', limit: 4 }),
    ]).then(([brandsRes, arrivalsRes, favoritesRes]) => {
      if (!active) return

      if (brandsRes.status === 'fulfilled') {
        const items = extractList(brandsRes.value, 'brands').map(normalizeBrand)
        if (items.length) setBrands(items)
      }

      if (arrivalsRes.status === 'fulfilled') {
        const items = extractList(arrivalsRes.value, 'products').map(normalizeProduct)
        if (items.length) setArrivals(items)
      }

      if (favoritesRes.status === 'fulfilled') {
        const items = extractList(favoritesRes.value, 'products').map(normalizeProduct)
        if (items.length) setFavorites(items)
      }
    })

    return () => {
      active = false
    }
  }, [])

  // Query backend search endpoint when URL contains ?search=...
  useEffect(() => {
    if (!query) return undefined
    let active = true

    catalogApi
      .getProducts({ search: query })
      .then((payload) => {
        if (!active) return
        const items = extractList(payload, 'products').map(normalizeProduct)
        setSearchResult({ query, items })
      })
      .catch(() => {
        if (!active) return
        const fallbackMatches = arrivals.filter((product) =>
          `${product.name} ${product.brand}`
            .toLocaleLowerCase()
            .includes(query.toLocaleLowerCase())
        )
        setSearchResult({ query, items: fallbackMatches })
      })

    return () => {
      active = false
    }
  }, [query, arrivals])

  const isSearching = Boolean(query) && searchResult.query !== query
  const matchingProducts = searchResult.query === query ? searchResult.items : []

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
          {isSearching ? (
            <p className="home-search-empty">Searching...</p>
          ) : matchingProducts.length ? (
            <ProductGrid products={matchingProducts} />
          ) : (
            <p className="home-search-empty">No products matched “{query}”. Try a car name or brand.</p>
          )}
        </section>
      ) : (
        <>
          <section className="home-hero">
            <div className="home-hero__copy">
              <p className="home-eyebrow">THE COLLECTOR&apos;S GARAGE</p>
              <h1>Small scale.<br />Legendary status.</h1>
              <p className="home-hero__description">Tiny cars. Big stories. Find the next icon for your shelf.</p>
              <Link className="home-button" to="/product_listing">Explore the collection <span aria-hidden="true">→</span></Link>
            </div>
            <img className="home-hero__image" src={loginImage} alt="Blue collector model car on a dark road" />
            <div className="home-hero__index">01 <span /> 04</div>
          </section>

          <div className="home-trust" aria-label="Shopping benefits">
            <span>100% authentic</span><i aria-hidden="true" />
            <span>Secure checkout</span><i aria-hidden="true" />
            <span>Collector-first support</span>
          </div>

          <section className="home-section home-categories">
            <div className="home-section__heading">
              <div>
                <p className="home-eyebrow">YOUR NEXT OBSESSION</p>
                <h2>Find your next obsession.</h2>
                <p>Explore the names every collector knows.</p>
              </div>
              <Link to="/product_listing" className="home-text-link">View all brands <span aria-hidden="true">→</span></Link>
            </div>
            <div className="category-grid">
              {brands.map((brand) => (
                <Link
                  className="category-tile"
                  to={
                    brand.displayName || brand.name
                      ? `/product_listing?brand=${encodeURIComponent(brand.displayName || brand.name)}`
                      : '/product_listing'
                  }
                  key={brand.id || brand.name}
                >
                  <span>{brand.name}</span><span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="home-section">
            <div className="home-section__heading">
              <div>
                <p className="home-eyebrow">JUST ARRIVED</p>
                <h2>Fresh off the box.</h2>
              </div>
              <Link to="/product_listing?sort=newest" className="home-text-link">Shop new arrivals <span aria-hidden="true">→</span></Link>
            </div>
            <ProductGrid products={arrivals} />
          </section>

          <section className="home-feature">
            <div>
              <p className="home-eyebrow">MORE THAN A MODEL</p>
              <h2>Not just a hobby.<br />A whole world.</h2>
              <p>Discover the stories, details, and community behind every little legend.</p>
            </div>
            <Link className="home-button home-button--dark" to="/how-it-works">Join the community <span aria-hidden="true">→</span></Link>
          </section>

          <section className="home-section home-favorites">
            <div className="home-section__heading">
              <div>
                <p className="home-eyebrow">LOVED BY COLLECTORS</p>
                <h2>The crowd favorites.</h2>
              </div>
              <Link to="/product_listing?sort=popular" className="home-text-link">Shop best sellers <span aria-hidden="true">→</span></Link>
            </div>
            <ProductGrid products={favorites} />
          </section>
        </>
      )}
    </main>
  )
}

export default Home
