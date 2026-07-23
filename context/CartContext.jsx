'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
const KEY = 'fahimx_cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved) setItems(JSON.parse(saved));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, loaded]);

  const lineKey = (i) => `${i.productId}__${i.color || ''}__${i.size || ''}`;

  const addItem = (product, { color, size, qty = 1 } = {}) => {
    setItems((prev) => {
      const key = `${product.id}__${color || ''}__${size || ''}`;
      const existing = prev.find((i) => lineKey(i) === key);
      if (existing) {
        return prev.map((i) =>
          lineKey(i) === key ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name_en: product.name_en,
          name_bn: product.name_bn,
          price: product.discount_price || product.price,
          image: product.images?.[0] || '',
          color,
          size,
          qty,
        },
      ];
    });
  };

  const updateQty = (item, qty) => {
    if (qty < 1) return removeItem(item);
    setItems((prev) =>
      prev.map((i) => (lineKey(i) === lineKey(item) ? { ...i, qty } : i))
    );
  };

  const removeItem = (item) => {
    setItems((prev) => prev.filter((i) => lineKey(i) !== lineKey(item)));
  };

  const clearCart = () => setItems([]);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQty, removeItem, clearCart, subtotal, count }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
