import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiJson } from '../api/client';
import type { Cart } from '../api/models';
import { useToast } from '../layout/toast';

export interface AddToCartDetail {
  productId: string;
  title: string;
}

/**
 * Any part of the app (product cards, recommendations, the wishlist…) can add to the cart
 * by dispatching a "cart:add" event, without passing callbacks down the tree.
 */
export function requestAddToCart(detail: AddToCartDetail): void {
  window.dispatchEvent(new CustomEvent<AddToCartDetail>('cart:add', { detail }));
}

const CartCountContext = createContext(0);

export function CartProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);
  const toast = useToast();

  useEffect(() => {
    apiJson<Cart>('/api/cart').then((cart) => setCount(cart.count));
  }, []);

  useEffect(() => {
    function onAdd(event: Event) {
      const { productId, title } = (event as CustomEvent<AddToCartDetail>).detail;

      apiJson<Cart>('/api/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      }).then((cart) => {
        setCount(cart.count);
        toast(`Added “${title}” to your cart`);
      });
    }

    window.addEventListener('cart:add', onAdd);
    // FIX (ticket 2): remove the listener in the cleanup. Without it, every time the effect runs again
    // another listener is added. In dev, StrictMode runs effects twice on mount, so there were two
    // listeners and every click sent two POSTs.
    return () => window.removeEventListener('cart:add', onAdd);
  }, [toast]);

  return <CartCountContext.Provider value={count}>{children}</CartCountContext.Provider>;
}

export const useCartCount = () => useContext(CartCountContext);
