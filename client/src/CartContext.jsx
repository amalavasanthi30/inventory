import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext(null);

// Cart is kept in the browser (localStorage), one cart per customer.
export function CartProvider({ children }) {
  const { user } = useAuth();
  const key = `cart_${user?._id || "guest"}`;

  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      /* storage full / blocked */
    }
  }, [items, key]);

  // returns "added" or "max" (already have all the stock)
  const add = (product) => {
    const found = items.find((i) => i._id === product._id);
    if (found && found.quantity >= product.quantity) return "max";
    setItems((cur) => {
      const existing = cur.find((i) => i._id === product._id);
      if (existing) {
        return cur.map((i) =>
          i._id === product._id ? { ...i, quantity: i.quantity + 1, stock: product.quantity } : i
        );
      }
      return [
        ...cur,
        {
          _id: product._id,
          name: product.name,
          productCode: product.productCode,
          price: product.price,
          image: product.image,
          stock: product.quantity,
          quantity: 1,
        },
      ];
    });
    return "added";
  };

  const setQty = (id, qty) =>
    setItems((cur) =>
      cur.map((i) => (i._id === id ? { ...i, quantity: Math.max(1, Math.min(qty, i.stock)) } : i))
    );

  const remove = (id) => setItems((cur) => cur.filter((i) => i._id !== id));
  const clear = () => setItems([]);

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, total, count: items.length }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
