import { useContext } from 'react'
import { StoreConfigContext } from '../context/storeConfigCtx.js'

export function useStoreConfig() {
  const context = useContext(StoreConfigContext)
  if (!context) {
    throw new Error('useStoreConfig must be used within a StoreConfigProvider')
  }
  return context
}

export default useStoreConfig
