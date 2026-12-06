import { useState, useMemo, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useWishlist } from '../../context/WishlistContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useStoreConfig } from '../../hooks/useStoreConfig.js'
import { catalogApi } from '../../services/service.js'
import { getErrorMessage } from '../../utils/errorHandler.js'
import { normalizeCatalogProduct } from '../../utils/productCatalog.js'
import './SearchResults.css'

const ITEMS_PER_PAGE = 8

function SearchResults() {
  const [searchParams] = useSearchParams()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { addToCart } = useCart()
  const { brands, categories, productAttributeSchema, industry } = useStoreConfig()

  const searchQuery = (searchParams.get('q') || searchParams.get('search') || '').trim()

  const [fetchState, setFetchState] = useState({
    loadedKey: null,
    products: [],
    error: '',
  })
  const [prevQuery, setPrevQuery] = useState(searchQuery)
  const [selectedBrands, setSelectedBrands] = useState([])
  const [selectedCategories, setSelectedCategories] = useState([])
  const [selectedAttributes, setSelectedAttributes] = useState({})
  const [inStockOnly, setInStockOnly] = useState(false)
  const [maxPrice, setMaxPrice] = useState(4999)
  const [sortBy, setSortBy] = useState('featured')
  const [addedItems, setAddedItems] = useState({})
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)

  if (searchQuery !== prevQuery) {
    setPrevQuery(searchQuery)
    setCurrentPage(1)
  }

  const requestKey = `${searchQuery}::${industry}`
  const loading = fetchState.loadedKey !== requestKey
  const products = fetchState.products
  const error = fetchState.error

  useEffect(() => {
    let active = true

    catalogApi
      .getProducts({ q: searchQuery, limit: 100 })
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
          error: getErrorMessage(err, 'Unable to search products right now.'),
        })
      })

    return () => {
      active = false
    }
  }, [searchQuery, industry, requestKey])

  const filterableAttributes = useMemo(
    () =>
      (productAttributeSchema || []).filter(
        (attr) => attr.filterable && (attr.type === 'boolean' || Array.isArray(attr.options))
      ),
    [productAttributeSchema]
  )

  const handleBrandChange = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    )
    setCurrentPage(1)
  }

  const handleCategoryChange = (categorySlug) => {
    setSelectedCategories((prev) =>
      prev.includes(categorySlug)
        ? prev.filter((c) => c !== categorySlug)
        : [...prev, categorySlug]
    )
    setCurrentPage(1)
  }

  const handleAttributeChange = (key, value) => {
    setSelectedAttributes((prev) => {
      const current = prev[key] || []
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value]
      return { ...prev, [key]: next }
    })
    setCurrentPage(1)
  }

  const handleResetFilters = () => {
    setSelectedBrands([])
    setSelectedCategories([])
    setSelectedAttributes({})
    setInStockOnly(false)
    setMaxPrice(4999)
    setCurrentPage(1)
  }

  const handleAddToCart = (product) => {
    addToCart(product, 1)
    setAddedItems((prev) => ({ ...prev, [product.id]: true }))
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [product.id]: false }))
    }, 1200)
  }

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (selectedBrands.length > 0 && !selectedBrands.includes(product.brand)) {
        return false
      }
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.categorySlug) &&
        !selectedCategories.includes(product.category)
      ) {
        return false
      }
      for (const [attrKey, values] of Object.entries(selectedAttributes)) {
        if (values && values.length > 0) {
          const rawVal = product.attributes?.[attrKey]
          if (rawVal === undefined || rawVal === null) return false
          if (!values.includes(String(rawVal))) return false
        }
      }
      if (inStockOnly && !product.inStock) {
        return false
      }
      if (product.price > maxPrice) {
        return false
      }
      return true
    })
  }, [
    products,
    selectedBrands,
    selectedCategories,
    selectedAttributes,
    inStockOnly,
    maxPrice,
  ])

  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price
      if (sortBy === 'price-high') return b.price - a.price
      if (sortBy === 'rating') return Number(b.rating) - Number(a.rating)
      return 0
    })
  }, [filteredProducts, sortBy])

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / ITEMS_PER_PAGE))
  const safePage = currentPage > totalPages ? 1 : currentPage

  const paginatedProducts = useMemo(() => {
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE
    return sortedProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [sortedProducts, safePage])

  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1)
    }
    if (safePage <= 3) {
      return [1, 2, 3, '...', totalPages]
    }
    if (safePage >= totalPages - 2) {
      return [1, '...', totalPages - 2, totalPages - 1, totalPages]
    }
    return [1, '...', safePage, '...', totalPages]
  }, [totalPages, safePage])

  const startIndex =
    sortedProducts.length === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1
  const endIndex = Math.min(safePage * ITEMS_PER_PAGE, sortedProducts.length)

  const hasQuery = searchQuery.length > 0

  return (
    <main className="search-page">
      <div className="search-container">
        <nav className="search-breadcrumb" aria-label="Breadcrumb">
          <Link to="/home">Home</Link>
          <span className="search-breadcrumb__divider">/</span>
          <span className="search-breadcrumb__current">Search results</span>
        </nav>

        <header className="search-header">
          <h1 className="search-title">
            {hasQuery ? `Results for “${searchQuery}”` : 'All products'}
          </h1>
          <p className="search-subtitle">
            {sortedProducts.length}{' '}
            {sortedProducts.length === 1 ? 'product' : 'products'} found
          </p>
        </header>

        <div className="search-mobile-filter-bar">
          <button
            type="button"
            className="search-filter-toggle-btn"
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            aria-expanded={mobileFilterOpen}
          >
            <span>
              ⚙ Filters {selectedBrands.length > 0 ? `(${selectedBrands.length})` : ''}
            </span>
            <span>{mobileFilterOpen ? '▲ Hide' : '▼ Show'}</span>
          </button>

          <div className="search-mobile-sort">
            <label htmlFor="search-mobile-sort-select">Sort by:</label>
            <select
              id="search-mobile-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Rating</option>
            </select>
          </div>
        </div>

        <div className="search-layout">
          <aside
            className={`search-sidebar ${mobileFilterOpen ? 'search-sidebar--open' : ''}`}
            aria-label="Search filters"
          >
            <div className="search-sidebar__header">
              <h2>Filters</h2>
              <button
                type="button"
                className="search-sidebar__reset"
                onClick={handleResetFilters}
              >
                Reset
              </button>
            </div>

            {brands.length > 0 && (
              <div className="search-filter-group">
                <h3 className="search-filter-group__title">BRANDS</h3>
                <div className="search-filter-options">
                  {brands.map((brand) => (
                    <label className="search-filter-checkbox" key={brand.slug}>
                      <input
                        type="checkbox"
                        checked={selectedBrands.includes(brand.name)}
                        onChange={() => handleBrandChange(brand.name)}
                      />
                      <span className="search-filter-custom-check" />
                      <span className="search-filter-label">{brand.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {categories.length > 0 && (
              <div className="search-filter-group">
                <h3 className="search-filter-group__title">CATEGORY</h3>
                <div className="search-filter-options">
                  {categories.map((cat) => (
                    <label className="search-filter-checkbox" key={cat.slug}>
                      <input
                        type="checkbox"
                        checked={
                          selectedCategories.includes(cat.slug) ||
                          selectedCategories.includes(cat.name)
                        }
                        onChange={() => handleCategoryChange(cat.slug)}
                      />
                      <span className="search-filter-custom-check" />
                      <span className="search-filter-label">{cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="search-filter-group">
              <h3 className="search-filter-group__title">PRICE RANGE</h3>
              <div className="search-price-slider-wrap">
                <input
                  type="range"
                  min="20"
                  max="4999"
                  step="50"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value))
                    setCurrentPage(1)
                  }}
                  className="search-price-range"
                  aria-label="Price range"
                />
                <div className="search-price-values">
                  <span>₹20</span>
                  <span>₹{maxPrice.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {filterableAttributes.map((attr) => {
              const options =
                attr.type === 'boolean'
                  ? [
                      { label: 'Yes', value: 'true' },
                      { label: 'No', value: 'false' },
                    ]
                  : (attr.options || []).map((opt) => ({ label: opt, value: opt }))

              return (
                <div className="search-filter-group" key={attr.key}>
                  <h3 className="search-filter-group__title">
                    {attr.label.toUpperCase()}
                  </h3>
                  <div className="search-filter-options">
                    {options.map((option) => (
                      <label className="search-filter-checkbox" key={option.value}>
                        <input
                          type="checkbox"
                          checked={(selectedAttributes[attr.key] || []).includes(
                            option.value
                          )}
                          onChange={() =>
                            handleAttributeChange(attr.key, option.value)
                          }
                        />
                        <span className="search-filter-custom-check" />
                        <span className="search-filter-label">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )
            })}

            <div className="search-filter-group">
              <h3 className="search-filter-group__title">AVAILABILITY</h3>
              <div className="search-filter-options">
                <label className="search-filter-checkbox">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => {
                      setInStockOnly(e.target.checked)
                      setCurrentPage(1)
                    }}
                  />
                  <span className="search-filter-custom-check" />
                  <span className="search-filter-label">In stock only</span>
                </label>
              </div>
            </div>
          </aside>

          <section className="search-content">
            <div className="search-toolbar">
              <span className="search-count">
                {hasQuery
                  ? `${sortedProducts.length} matching products`
                  : `Showing ${startIndex}-${endIndex} of ${sortedProducts.length} products`}
              </span>

              <div className="search-sort desktop-sort">
                <label htmlFor="search-sort-select">Sort by:</label>
                <div className="search-sort-select-wrapper">
                  <select
                    id="search-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="featured">Featured</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Rating</option>
                  </select>
                  <span className="search-sort-caret" aria-hidden="true">⌄</span>
                </div>
              </div>
            </div>

            {error ? (
              <div className="search-no-results" role="alert">
                <h3>Search unavailable</h3>
                <p>{error}</p>
              </div>
            ) : loading ? (
              <div className="search-no-results">
                <p>Searching catalog...</p>
              </div>
            ) : paginatedProducts.length === 0 ? (
              <div className="search-no-results">
                <h3>
                  No products match {hasQuery ? `“${searchQuery}”` : 'your filters'}
                </h3>
                <p>
                  Try checking your spelling, clearing filters, or searching by brand or category.
                </p>
                <button
                  type="button"
                  className="search-reset-button"
                  onClick={handleResetFilters}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="search-grid">
                {paginatedProducts.map((product, idx) => {
                  const isSaved = isWishlisted(product.id)
                  const isAdded = !!addedItems[product.id]

                  return (
                    <article className="search-card" key={`${product.id}-${idx}`}>
                      <div className="search-card__media">
                        <Link
                          to={`/product_details/${product.id}`}
                          aria-label={`View ${product.name}`}
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                          />
                        </Link>
                        <button
                          type="button"
                          className={`search-card__wishlist ${
                            isSaved ? 'search-card__wishlist--active' : ''
                          }`}
                          onClick={() => toggleWishlist(product)}
                          aria-label={
                            isSaved
                              ? `Remove ${product.name} from wishlist`
                              : `Add ${product.name} to wishlist`
                          }
                        >
                          {isSaved ? '♥' : '♡'}
                        </button>
                      </div>

                      <div className="search-card__body">
                        <div className="search-card__tag">{product.brandTag}</div>

                        <h2 className="search-card__title">
                          <Link to={`/product_details/${product.id}`}>{product.name}</Link>
                        </h2>

                        <div className="search-card__meta">
                          <span className="search-card__rating">
                            ★ {product.rating}
                          </span>
                          <span className="search-card__reviews">
                            ({product.reviewsCount})
                          </span>
                          <span className="search-card__dot">•</span>
                          <span className="search-card__stock">
                            {product.inStock ? 'In stock' : 'Out of stock'}
                          </span>
                        </div>

                        <div className="search-card__footer">
                          <span className="search-card__price">
                            ₹{product.price.toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            className={`search-card__add ${
                              isAdded ? 'search-card__add--added' : ''
                            }`}
                            onClick={() => handleAddToCart(product)}
                            aria-label={`Add ${product.name} to cart`}
                          >
                            {isAdded ? '✓' : '+'}
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}

            {sortedProducts.length > 0 && (
              <nav className="search-pagination" aria-label="Pagination">
                <button
                  type="button"
                  className="search-pagination__prev"
                  disabled={safePage === 1}
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1))
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                >
                  ← Previous
                </button>

                <div className="search-pagination__numbers">
                  {pageNumbers.map((num, i) =>
                    num === '...' ? (
                      <span className="search-pagination__ellipsis" key={`dots-${i}`}>
                        ...
                      </span>
                    ) : (
                      <button
                        type="button"
                        key={num}
                        className={`search-pagination__num ${safePage === num ? 'is-active' : ''}`}
                        onClick={() => {
                          setCurrentPage(num)
                          window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                      >
                        {num}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  className="search-pagination__next"
                  disabled={safePage === totalPages}
                  onClick={() => {
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                >
                  Next →
                </button>
              </nav>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}

export default SearchResults
