import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { shippingFor } from "../utils.js";

const CartContext = createContext(null);
const STORAGE_KEY = "leafy-lane-cart";

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, qty = 1) => {
    setItems((list) => {
      const found = list.find((i) => i._id === product._id);
      if (found) {
        return list.map((i) =>
          i._id === product._id ? { ...i, qty: Math.min(i.qty + qty, product.stock || 20) } : i
        );
      }
      return [...list, { ...product, qty }];
    });
  };

  const setQty = (id, qty) =>
    setItems((list) =>
      list
        .map((i) => (i._id === id ? { ...i, qty: Math.min(qty, i.stock || 20) } : i))
        .filter((i) => i.qty > 0)
    );

  const removeItem = (id) => setItems((list) => list.filter((i) => i._id !== id));
  const clear = () => setItems([]);

  const value = useMemo(() => {
    const count = items.reduce((n, i) => n + i.qty, 0);
    const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
    const shipping = shippingFor(subtotal);
    return { items, count, subtotal, shipping, total: subtotal + shipping, addItem, setQty, removeItem, clear };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
