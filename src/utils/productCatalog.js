const GENERIC_PLACEHOLDER_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'><rect width='600' height='600' fill='%23f4f4f2'/><rect x='220' y='210' width='160' height='140' rx='16' fill='none' stroke='%23b5bcc0' stroke-width='10'/><circle cx='268' cy='258' r='14' fill='%23b5bcc0'/><path d='M235 330l48-48 34 32 24-22 24 38' fill='none' stroke='%23b5bcc0' stroke-width='10' stroke-linecap='round' stroke-linejoin='round'/><text x='300' y='405' text-anchor='middle' font-family='sans-serif' font-size='22' fill='%23858e93'>Product Image</text></svg>"

const GENERIC_BANNER_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='900' viewBox='0 0 1200 900'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%25' stop-color='%23182024'/><stop offset='100%25' stop-color='%232e3c43'/></linearGradient></defs><rect width='1200' height='900' fill='url(%23g)'/></svg>"

export const DEFAULT_STORE_CONFIG = {
  shopCode: 'default',
  shopName: 'Storefront',
  templateCode: 'GENERAL',
  industry: 'GENERAL',
  branding: {
    brandName: 'STORE',
    brandCaption: 'ONLINE',
    primaryColor: '#ed3e29',
    loginImageUrl: GENERIC_BANNER_SVG,
    heroImageUrl: GENERIC_BANNER_SVG,
    tagline: 'Quality products. Delivered with care.',
    subTagline: 'Curated catalog. Authentic brands. Customer-first.',
    announcementText: '',
    searchPlaceholder: 'Search products, brands, categories and more',
    loginHeading: 'Quality products.\nDelivered daily.',
    loginSubheading: 'WELCOME TO OUR STORE',
    heroEyebrow: 'FEATURED STOREFRONT',
    heroTitle: 'Curated picks.\nDelivered fast.',
    heroDescription: 'Discover trusted products across our catalog.',
    heroCtaLabel: 'Explore catalog',
    trustBadges: ['100% genuine', 'Secure checkout', 'Dedicated support'],
    categoriesEyebrow: 'SHOP BY CATEGORY',
    categoriesTitle: 'Explore our categories.',
    categoriesSubtitle: 'Discover trusted brands and curated collections.',
    featureEyebrow: 'QUALITY & TRUST',
    featureTitle: 'Curated selection.\nBuilt around you.',
    featureDescription:
      'Discover authentic products, transparent pricing and reliable delivery.',
    saleLabel: 'SALE',
  },
  productAttributeSchema: [],
  allowedUnits: ['PIECE'],
  categories: [],
  brands: [],
}

export function resolveProductImage(product) {
  if (product?.imageUrl) return product.imageUrl
  if (product?.image) return product.image
  return GENERIC_PLACEHOLDER_SVG
}

export function getHeroImage(branding) {
  return branding?.heroImageUrl || GENERIC_BANNER_SVG
}

export function getLoginImage(branding) {
  return branding?.loginImageUrl || GENERIC_BANNER_SVG
}

export function formatUnitSummary(product) {
  if (!product?.unit) return ''
  const qty = product.unitQuantity ?? 1
  if (product.unit === 'PIECE' && Number(qty) === 1) {
    return product.variantName || '1 Piece'
  }
  return `${qty} ${product.unit.toLowerCase()}`
}

export function normalizeCatalogProduct(product) {
  if (!product) return null
  const attrs =
    product.attributes && typeof product.attributes === 'object'
      ? product.attributes
      : {}
  const price = Number(product.price ?? 0)
  const originalPrice = Number(product.originalPrice ?? price)

  return {
    ...product,
    id: String(product.id),
    price,
    originalPrice,
    discount:
      product.discount ||
      (originalPrice > price && originalPrice > 0
        ? `SAVE ${Math.round(((originalPrice - price) / originalPrice) * 100)}%`
        : ''),
    rating: String(product.rating || '4.8'),
    reviewsCount: String(product.reviewsCount ?? product.reviews ?? 0),
    stockCount: Number(product.stockCount ?? 10),
    inStock: product.inStock !== undefined ? Boolean(product.inStock) : true,
    attributes: attrs,
    image: resolveProductImage(product),
    brandTag:
      product.brandTag ||
      [product.brand || product.category, formatUnitSummary(product)]
        .filter(Boolean)
        .join(' / ')
        .toUpperCase(),
  }
}

export function formatAttributeDisplayValue(value) {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (value === null || value === undefined || value === '') return ''
  return String(value)
}
