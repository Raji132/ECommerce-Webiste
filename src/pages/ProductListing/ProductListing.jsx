import { useState, useMemo, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useWishlist } from '../../context/WishlistContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useStoreConfig } from '../../hooks/useStoreConfig.js'
import { catalogApi } from '../../services/service.js'
import { getErrorMessage } from '../../utils/errorHandler.js'
import { normalizeCatalogProduct } from '../../utils/productCatalog.js'
import './ProductListing.css'

const ITEMS_PER_PAGE = 8

function ProductListing() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { addToCart } = useCart()
  const {
    brands,
    categories,
    productAttributeSchema,
    branding,
    industry,
    shopName,
  } = useStoreConfig()

  const categoryParam = searchParams.get('category') || ''
  const [prevCategoryParam, setPrevCategoryParam] = useState(categoryParam)
  const [selectedCategories, setSelectedCategories] = useState(() =>
    categoryParam ? [categoryParam] : []
  )

  if (categoryParam !== prevCategoryParam) {
    setPrevCategoryParam(categoryParam)
    setSelectedCategories(categoryParam ? [categoryParam] : [])
  }

  const [fetchState, setFetchState] = useState({
    loadedKey: null,
    products: [],
    error: '',
  })
  const [selectedBrands, setSelectedBrands] = useState([])
  const [selectedAttributes, setSelectedAttributes] = useState({})
  const [inStockOnly, setInStockOnly] = useState(false)
  const [maxPrice, setMaxPrice] = useState(4999)
  const [sortBy, setSortBy] = useState('featured')
  const [addedItems, setAddedItems] = useState({})
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)

  const requestKey = `${industry}`
  const loading = fetchState.loadedKey !== requestKey
  const products = fetchState.products
  const error = fetchState.error

  useEffect(() => {
    let active = true

    catalogApi
      .getProducts({ limit: 100 })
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
          error: getErrorMessage(err, 'Unable to load products.'),
        })
      })

    return () => {
      active = false
    }
  }, [industry, requestKey])

  const filterableAttributes = useMemo(
    () =>
      (productAttributeSchema || []).filter(
        (attr) => attr.filterable && (attr.type === 'boolean' || Array.isArray(attr.options))
      ),
    [productAttributeSchema]
  )

  const handleBrandChange = (brandName) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName)
        ? prev.filter((b) => b !== brandName)
        : [...prev, brandName]
    )
    setCurrentPage(1)
  }

  const handleCategoryChange = (categorySlugOrName) => {
    setSelectedCategories((prev) =>
      prev.includes(categorySlugOrName)
        ? prev.filter((c) => c !== categorySlugOrName)
        : [...prev, categorySlugOrName]
    )
    if (searchParams.has('category')) {
      setSearchParams({}, { replace: true })
    }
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
    if (searchParams.has('category')) {
      setSearchParams({}, { replace: true })
    }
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
      if (selectedCategories.length > 0) {
        const matchesCat =
          selectedCategories.includes(product.categorySlug) ||
          selectedCategories.includes(product.category)
        if (!matchesCat) return false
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

  return (
    <main className="shop-page">
      <div className="shop-container">
        <nav className="shop-breadcrumb" aria-label="Breadcrumb">
          <Link to="/home">Home</Link>
          <span className="shop-breadcrumb__divider">/</span>
          <span className="shop-breadcrumb__current">Shop all</span>
        </nav>

        <header className="shop-header">
          <h1 className="shop-title">{branding?.categoriesTitle || `Browse ${shopName}`}</h1>
          <p className="shop-subtitle">
            {branding?.subTagline || 'Curated products ready for delivery.'}{' '}
            {sortedProducts.length} items.
          </p>
        </header>

        <div className="shop-mobile-filter-bar">
          <button
            type="button"
            className="shop-filter-toggle-btn"
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            aria-expanded={mobileFilterOpen}
          >
            <span>⚙ Filters {selectedBrands.length > 0 ? `(${selectedBrands.length})` : ''}</span>
            <span>{mobileFilterOpen ? '▲ Hide' : '▼ Show'}</span>
          </button>

          <div className="shop-mobile-sort">
            <label htmlFor="shop-mobile-sort-select">Sort by:</label>
            <select
              id="shop-mobile-sort-select"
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

        <div className="shop-layout">
          <aside
            className={`shop-sidebar ${mobileFilterOpen ? 'shop-sidebar--open' : ''}`}
            aria-label="Product filters"
          >
            <div className="shop-sidebar__header">
              <h2>Filters</h2>
              <button
                type="button"
                className="shop-sidebar__reset"
                onClick={handleResetFilters}
              >
                Reset
              </button>
            </div>

            {brands.length > 0 && (
              <div className="shop-filter-group">
                <h3 className="shop-filter-group__title">BRANDS</h3>
                <div className="shop-filter-options">
                  {brands.map((brand) => (
                    <label className="shop-filter-checkbox" key={brand.slug}>
                      <input
                        type="checkbox"
                        checked={selectedBrands.includes(brand.name)}
                        onChange={() => handleBrandChange(brand.name)}
                      />
                      <span className="shop-filter-custom-check" />
                      <span className="shop-filter-label">{brand.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {categories.length > 0 && (
              <div className="shop-filter-group">
                <h3 className="shop-filter-group__title">CATEGORY</h3>
                <div className="shop-filter-options">
                  {categories.map((cat) => (
                    <label className="shop-filter-checkbox" key={cat.slug}>
                      <input
                        type="checkbox"
                        checked={
                          selectedCategories.includes(cat.slug) ||
                          selectedCategories.includes(cat.name)
                        }
                        onChange={() => handleCategoryChange(cat.slug)}
                      />
                      <span className="shop-filter-custom-check" />
                      <span className="shop-filter-label">{cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="shop-price-slider-wrap">
              <h3 className="shop-filter-group__title">PRICE RANGE</h3>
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
                className="shop-price-range"
                aria-label="Price range"
              />
              <div className="shop-price-values">
                <span>₹20</span>
                <span>₹{maxPrice.toLocaleString('en-IN')}</span>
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
                <div className="shop-filter-group" key={attr.key}>
                  <h3 className="shop-filter-group__title">
                    {attr.label.toUpperCase()}
                  </h3>
                  <div className="shop-filter-options">
                    {options.map((option) => (
                      <label className="shop-filter-checkbox" key={option.value}>
                        <input
                          type="checkbox"
                          checked={(selectedAttributes[attr.key] || []).includes(
                            option.value
                          )}
                          onChange={() =>
                            handleAttributeChange(attr.key, option.value)
                          }
                        />
                        <span className="shop-filter-custom-check" />
                        <span className="shop-filter-label">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )
            })}

            <div className="shop-filter-group">
              <h3 className="shop-filter-group__title">AVAILABILITY</h3>
              <div className="shop-filter-options">
                <label className="shop-filter-checkbox">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => {
                      setInStockOnly(e.target.checked)
                      setCurrentPage(1)
                    }}
                  />
                  <span className="shop-filter-custom-check" />
                  <span className="shop-filter-label">In stock only</span>
                </label>
              </div>
            </div>
          </aside>

          <section className="shop-content">
            <div className="shop-toolbar">
              <span className="shop-count">
                Showing {startIndex}-{endIndex} of {sortedProducts.length} products
              </span>

              <div className="shop-sort desktop-sort">
                <label htmlFor="shop-sort-select">Sort by:</label>
                <div className="shop-sort-select-wrapper">
                  <select
                    id="shop-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="featured">Featured</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Rating</option>
                  </select>
                  <span className="shop-sort-caret" aria-hidden="true">⌄</span>
                </div>
              </div>
            </div>

            {error ? (
              <div className="shop-no-results" role="alert">
                <h3>Unable to load catalog</h3>
                <p>{error}</p>
              </div>
            ) : loading ? (
              <div className="shop-no-results">
                <p>Loading products...</p>
              </div>
            ) : paginatedProducts.length === 0 ? (
              <div className="shop-no-results">
                <h3>No products match your filters</h3>
                <p>Try resetting some filters to see available stock.</p>
                <button
                  type="button"
                  className="shop-reset-button"
                  onClick={handleResetFilters}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="shop-grid">
                {paginatedProducts.map((product, idx) => {
                  const isSaved = isWishlisted(product.id)
                  const isAdded = !!addedItems[product.id]

                  return (
                    <article className="product-listing-card" key={`${product.id}-${idx}`}>
                      <div className="product-listing-card__media">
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
                          className={`product-listing-card__wishlist ${
                            isSaved ? 'product-listing-card__wishlist--active' : ''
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

                      <div className="product-listing-card__body">
                        <div className="product-listing-card__tag">
                          {product.brandTag}
                        </div>

                        <h2 className="product-listing-card__title">
                          <Link to={`/product_details/${product.id}`}>{product.name}</Link>
                        </h2>

                        <div className="product-listing-card__meta">
                          <span className="product-listing-card__rating">
                            ★ {product.rating}
                          </span>
                          <span className="product-listing-card__reviews">
                            ({product.reviewsCount})
                          </span>
                          <span className="product-listing-card__dot">•</span>
                          <span className="product-listing-card__stock">
                            {product.inStock ? 'In stock' : 'Out of stock'}
                          </span>
                        </div>

                        <div className="product-listing-card__footer">
                          <span className="product-listing-card__price">
                            ₹{product.price.toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            className={`product-listing-card__add ${
                              isAdded ? 'product-listing-card__add--added' : ''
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
              <nav className="shop-pagination" aria-label="Pagination">
                <button
                  type="button"
                  className="shop-pagination__prev"
                  disabled={safePage === 1}
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1))
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                >
                  ← Previous
                </button>

                <div className="shop-pagination__numbers">
                  {pageNumbers.map((num, i) =>
                    num === '...' ? (
                      <span className="shop-pagination__ellipsis" key={`dots-${i}`}>
                        ...
                      </span>
                    ) : (
                      <button
                        type="button"
                        key={num}
                        className={`shop-pagination__num ${safePage === num ? 'is-active' : ''}`}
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
                  className="shop-pagination__next"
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

export default ProductListing
