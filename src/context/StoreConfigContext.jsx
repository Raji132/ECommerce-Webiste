import { useState, useEffect, useCallback } from 'react'
import Loader from '../components/common/Loader.jsx'
import { storeApi } from '../services/service.js'
import { DEFAULT_STORE_CONFIG } from '../utils/productCatalog.js'
import { StoreConfigContext } from './storeConfigCtx.js'

function mergeWithDefaults(remoteConfig) {
  if (!remoteConfig || typeof remoteConfig !== 'object') {
    return DEFAULT_STORE_CONFIG
  }

  return {
    ...DEFAULT_STORE_CONFIG,
    ...remoteConfig,
    branding: {
      ...DEFAULT_STORE_CONFIG.branding,
      ...(remoteConfig.branding || {}),
    },
    categories: Array.isArray(remoteConfig.categories)
      ? remoteConfig.categories
      : [],
    brands: Array.isArray(remoteConfig.brands) ? remoteConfig.brands : [],
    productAttributeSchema: Array.isArray(remoteConfig.productAttributeSchema)
      ? remoteConfig.productAttributeSchema
      : [],
    allowedUnits: Array.isArray(remoteConfig.allowedUnits)
      ? remoteConfig.allowedUnits
      : DEFAULT_STORE_CONFIG.allowedUnits,
  }
}

export function StoreConfigProvider({ children }) {
  const [storeConfig, setStoreConfig] = useState(DEFAULT_STORE_CONFIG)
  const [loading, setLoading] = useState(true)

  const refreshStoreConfig = useCallback(async () => {
    try {
      const data = await storeApi.getConfig()
      const merged = mergeWithDefaults(data)
      setStoreConfig(merged)
    } catch {
      // Fallback gracefully to default config if offline
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    storeApi
      .getConfig()
      .then((data) => {
        if (active) {
          setStoreConfig(mergeWithDefaults(data))
        }
      })
      .catch(() => {
        // Fallback gracefully to default config if offline
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const title = [
      storeConfig.branding?.brandName,
      storeConfig.branding?.brandCaption,
    ]
      .filter(Boolean)
      .join(' ')
    if (title) {
      document.title = title
    }

    const accent = storeConfig.branding?.primaryColor || '#ed3e29'
    document.documentElement.style.setProperty('--store-accent', accent)
  }, [
    storeConfig.branding?.brandName,
    storeConfig.branding?.brandCaption,
    storeConfig.branding?.primaryColor,
  ])

  return (
    <StoreConfigContext.Provider
      value={{
        storeConfig,
        branding: storeConfig.branding,
        categories: storeConfig.categories,
        brands: storeConfig.brands,
        productAttributeSchema: storeConfig.productAttributeSchema,
        allowedUnits: storeConfig.allowedUnits,
        industry: storeConfig.industry,
        shopName: storeConfig.shopName,
        loading,
        refreshStoreConfig,
      }}
    >
      {loading ? <Loader fullPage label="Loading store..." /> : children}
    </StoreConfigContext.Provider>
  )
}
