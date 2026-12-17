import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);
const EMPTY_CART = { items: [], subtotal: 0, total: 0, itemCount: 0 };

export function CartProvider({ children }) {
  const { user, openAuthModal } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [cartError, setCartError] = useState('');

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    }
    try {
      const serverCart = await api.getCart();
      setCart(serverCart);
      setCartError('');
      return serverCart;
    } catch (err) {
      setCartError(err.message || 'Unable to load shopping bag.');
      return EMPTY_CART;
    }
  }, [user]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const executeAddToCart = async (productId, quantity = 1, { openDrawer = true, onSuccess } = {}) => {
    setSyncing(true);
    setCartError('');
    try {
      const serverCart = await api.addToCart(productId, quantity);
      setCart(serverCart);
      if (onSuccess) {
        onSuccess(serverCart);
      } else if (openDrawer) {
        setDrawerOpen(true);
      }
      return serverCart;
    } catch (err) {
      setCartError(err.message || 'Unable to add item to bag.');
      setDrawerOpen(true);
      return null;
    } finally {
      setSyncing(false);
    }
  };

  const addToCart = async (productId, quantity = 1, options = {}) => {
    if (!user) {
      openAuthModal(
        'login',
        'Please sign in to add essentials to your bag and save your ritual.',
        async () => {
          await executeAddToCart(productId, quantity, options);
        }
      );
      return null;
    }
    return executeAddToCart(productId, quantity, options);
  };

  const addManyToCart = async (productIds = []) => {
    const runBatch = async () => {
      setSyncing(true);
      setCartError('');
      try {
        let latest = null;
        for (const id of productIds) {
          latest = await api.addToCart(id, 1);
        }
        if (latest) setCart(latest);
        setDrawerOpen(true);
        return latest;
      } catch (err) {
        setCartError(err.message || 'Unable to add collection to bag.');
        setDrawerOpen(true);
        return null;
      } finally {
        setSyncing(false);
      }
    };

    if (!user) {
      openAuthModal(
        'login',
        'Please sign in to add the complete collection to your bag.',
        runBatch
      );
      return null;
    }
    return runBatch();
  };

  const updateQuantity = async (productId, quantity) => {
    if (!user) return;
    setSyncing(true);
    setCartError('');
    try {
      const serverCart = await api.updateCartItem(productId, quantity);
      setCart(serverCart);
    } catch (err) {
      setCartError(err.message || 'Unable to update quantity.');
    } finally {
      setSyncing(false);
    }
  };

  const removeItem = async (productId) => {
    if (!user) return;
    setSyncing(true);
    setCartError('');
    try {
      const serverCart = await api.removeCartItem(productId);
      setCart(serverCart);
    } catch (err) {
      setCartError(err.message || 'Unable to remove item.');
    } finally {
      setSyncing(false);
    }
  };

  const clearCart = async () => {
    if (!user) {
      setCart(EMPTY_CART);
      return;
    }
    setSyncing(true);
    setCartError('');
    try {
      const serverCart = await api.clearCart();
      setCart(serverCart);
    } catch (err) {
      setCartError(err.message || 'Unable to clear bag.');
    } finally {
      setSyncing(false);
    }
  };

  const placeOrder = async (deliveryAddress) => {
    const res = await api.placeOrder(deliveryAddress);
    setCart(EMPTY_CART);
    return res;
  };

  return (
    <CartContext.Provider
      value={{
        items: cart.items,
        subtotal: cart.subtotal,
        total: cart.total ?? cart.subtotal,
        itemCount: cart.itemCount,
        drawerOpen,
        syncing,
        cartError,
        setDrawerOpen,
        refreshCart,
        addToCart,
        addManyToCart,
        updateQuantity,
        removeItem,
        clearCart,
        placeOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
