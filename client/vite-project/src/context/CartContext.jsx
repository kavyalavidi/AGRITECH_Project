import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  addToCartRequest,
  clearCartRequest,
  getCartRequest,
  removeFromCartRequest,
  updateCartItemRequest,
} from '../services/cartService';
import { isBuyerRole } from '../utils/roles';
import { useAuth } from './AuthContext';

const EMPTY_CART = {
  items: [],
  totalItems: 0,
  totalQuantity: 0,
  totalAmount: 0,
};

const CartContext = createContext(null);

/**
 * Manages authenticated buyer (customer & agricultural shop) cart state with /api/cart.
 */
export function CartProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const isBuyer = isAuthenticated && isBuyerRole(user?.role);

  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isBuyer) {
      setCart(EMPTY_CART);
      return;
    }

    setLoading(true);
    try {
      const data = await getCartRequest();
      setCart(data.cart || EMPTY_CART);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [isBuyer]);

  useEffect(() => {
    if (!isBuyer) {
      return;
    }

    let active = true;
    getCartRequest()
      .then((data) => {
        if (active) {
          setCart(data.cart || EMPTY_CART);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setCart(EMPTY_CART);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isBuyer]);

  const activeCart = isBuyer ? cart : EMPTY_CART;

  const addItem = async (productId, quantity = 1) => {
    const data = await addToCartRequest({ productId, quantity });
    setCart(data.cart || EMPTY_CART);
    return data;
  };

  const updateItemQuantity = async (productId, quantity) => {
    const data = await updateCartItemRequest(productId, quantity);
    setCart(data.cart || EMPTY_CART);
    return data;
  };

  const removeItem = async (productId) => {
    const data = await removeFromCartRequest(productId);
    setCart(data.cart || EMPTY_CART);
    return data;
  };

  const clearCart = async () => {
    const data = await clearCartRequest();
    setCart(data.cart || EMPTY_CART);
    return data;
  };

  return (
    <CartContext.Provider
      value={{
        cart: activeCart,
        loading,
        isBuyer,
        isCustomer: isBuyer,
        refreshCart,
        addItem,
        updateItemQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside a CartProvider');
  }
  return context;
}
