import AppRoutes from './routes/AppRoutes.jsx'
import { StoreConfigProvider } from './context/StoreConfigContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { WishlistProvider } from './context/WishlistContext.jsx'
import { CartProvider } from './context/CartContext.jsx'

function App() {
  return (
    <StoreConfigProvider>
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </StoreConfigProvider>
  )
}

export default App
