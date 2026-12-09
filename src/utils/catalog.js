import loginImage from '../assets/images/login_logo.jpg'
import supraImage from '../assets/images/07a9431e8b005f2559ec35d4678f0e2a0f2c4b73.png'
import porscheImage from '../assets/images/183b86ba9b7783d8e8c3cf047ad82b14dc5984fd.png'
import skylineImage from '../assets/images/9062b76dc21645cb357456380dbf236aa64f9583.jpg'
import defenderImage from '../assets/images/cd63661889dad3d8cbd1714ec55b6ec7a12450ca.png'
import { resolveAssetUrl } from '../services/service.js'

export const DEFAULT_BRANDS = [
  { id: 'hot-wheels', name: 'HOT WHEELS', slug: 'hot-wheels' },
  { id: 'mini-gt', name: 'MINI GT', slug: 'mini-gt' },
  { id: 'matchbox', name: 'MATCHBOX', slug: 'matchbox' },
  { id: 'tarmac-works', name: 'TARMAC WORKS', slug: 'tarmac-works' },
]

export const DEFAULT_ARRIVALS = [
  {
    id: 4,
    name: 'Supra Turbo Coupe',
    brand: 'MINI GT',
    subDetails: 'Mini GT • 1:64 Scale',
    price: 1899,
    image: supraImage,
  },
  {
    id: 2,
    name: '911 GT3 RS',
    brand: 'HOT WHEELS',
    subDetails: 'Hot Wheels • 1:64 Scale',
    price: 1299,
    image: porscheImage,
  },
  {
    id: 1,
    name: 'Skyline GT-R R34',
    brand: 'TARMAC WORKS',
    subDetails: 'Tarmac Works • 1:64 Scale',
    price: 2499,
    image: skylineImage,
  },
  {
    id: 3,
    name: 'Defender 110',
    brand: 'MATCHBOX',
    subDetails: 'Matchbox • 1:64 Scale',
    price: 999,
    image: defenderImage,
  },
]

export const DEFAULT_FAVORITES = [
  {
    id: 1,
    name: 'Skyline GT-R R34',
    brand: 'TARMAC WORKS',
    subDetails: 'Tarmac Works • 1:64 Scale',
    price: 2499,
    image: skylineImage,
  },
  {
    id: 3,
    name: 'Defender 110',
    brand: 'MATCHBOX',
    subDetails: 'Matchbox • 1:64 Scale',
    price: 999,
    image: defenderImage,
  },
  {
    id: 4,
    name: 'Supra Turbo Coupe',
    brand: 'MINI GT',
    subDetails: 'Mini GT • 1:64 Scale',
    price: 1899,
    image: supraImage,
  },
  {
    id: 2,
    name: '911 GT3 RS',
    brand: 'HOT WHEELS',
    subDetails: 'Hot Wheels • 1:64 Scale',
    price: 1299,
    image: porscheImage,
  },
]

export function extractList(payload, nestedKey = 'items') {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.[nestedKey])) return payload[nestedKey]
  if (Array.isArray(payload?.products)) return payload.products
  if (Array.isArray(payload?.brands)) return payload.brands
  if (Array.isArray(payload?.categories)) return payload.categories
  return []
}

export function normalizeCategory(raw) {
  if (typeof raw === 'string') {
    return {
      id: raw.toLowerCase().replace(/\s+/g, '-'),
      name: raw,
      slug: raw.toLowerCase().replace(/\s+/g, '-'),
    }
  }
  const name = String(raw?.name || '').trim()
  return {
    id: raw?.id ?? name.toLowerCase().replace(/\s+/g, '-'),
    name,
    slug: raw?.slug || name.toLowerCase().replace(/\s+/g, '-'),
    imageUrl: resolveAssetUrl(raw?.imageUrl || raw?.image_url || ''),
  }
}

export function normalizeBrand(raw) {
  if (typeof raw === 'string') {
    return {
      id: raw.toLowerCase().replace(/\s+/g, '-'),
      name: raw.toUpperCase(),
      slug: raw.toLowerCase().replace(/\s+/g, '-'),
    }
  }
  const name = String(raw?.name || '').trim()
  return {
    id: raw?.id ?? name.toLowerCase().replace(/\s+/g, '-'),
    name: name.toUpperCase(),
    displayName: name,
    slug: raw?.slug || name.toLowerCase().replace(/\s+/g, '-'),
    logoUrl: resolveAssetUrl(raw?.logoUrl || raw?.logo_url || ''),
  }
}

export function normalizeProduct(raw) {
  const defaultVariant = Array.isArray(raw?.variants) ? raw.variants[0] : null
  const rawBrand =
    typeof raw?.brand === 'object' ? raw?.brand?.name : raw?.brand || raw?.brandName
  const brand = String(rawBrand || 'APEX').trim()
  const rawCategory =
    typeof raw?.category === 'object' ? raw?.category?.name : raw?.category
  const scale = raw?.scale || '1:64'
  const rawPrice =
    raw?.price ??
    raw?.sellingPrice ??
    raw?.selling_price ??
    defaultVariant?.sellingPrice ??
    defaultVariant?.selling_price ??
    0
  const rawImage =
    raw?.image || raw?.imageUrl || raw?.image_url || defaultVariant?.imageUrl || ''

  const stockCount =
    defaultVariant?.inventory?.quantityOnHand ??
    raw?.stockCount ??
    raw?.quantityOnHand

  return {
    id: raw?.id,
    variantId: raw?.variantId || defaultVariant?.id || null,
    name: raw?.name || 'Collector Model',
    brand,
    brandTag: raw?.brandTag || `${brand.toUpperCase()} / ${scale} SCALE`,
    scale,
    category: rawCategory || 'Diecast cars',
    rating: String(raw?.rating ?? raw?.averageRating ?? '4.8'),
    reviews: String(raw?.reviews ?? raw?.reviewCount ?? '0'),
    inStock:
      typeof raw?.inStock === 'boolean'
        ? raw.inStock
        : typeof stockCount === 'number'
          ? stockCount > 0
          : true,
    price: Number(rawPrice) || 0,
    subDetails:
      raw?.subDetails ||
      defaultVariant?.variantName ||
      `${brand} • ${scale} Scale`,
    image: rawImage ? resolveAssetUrl(rawImage) : loginImage,
    position: raw?.position,
  }
}
