// src/context/QuoteContext.jsx
import React, { createContext, useState, useEffect, useContext, useCallback, useRef } from "react";

const QuoteContext = createContext();

export function QuoteProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const localData = localStorage.getItem("hakim_quote_cart");
      const parsed = localData ? JSON.parse(localData) : [];
      return Array.isArray(parsed)
        ? parsed.map((item) => ({ ...item, qty: Math.max(1, parseInt(item.qty, 10) || 1) }))
        : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem("hakim_quote_cart", JSON.stringify(cart));
    } catch {}
  }, [cart]);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type, id: Date.now() });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  // No forced drawer open! Adds item (or increments qty) and displays a lightweight Toast.
  const addToCart = useCallback(
    (product) => {
      setCart((prev) => {
        const exists = prev.find((p) => p.id === product.id);
        if (exists) {
          return prev.map((p) =>
            p.id === product.id ? { ...p, qty: (parseInt(p.qty, 10) || 1) + 1 } : p
          );
        }
        return [
          ...prev,
          { id: product.id, name: product.name, code: product.code || null, qty: 1 },
        ];
      });
      showToast(`تمت إضافة "${product.name}" لقائمة التسعير`);
    },
    [showToast]
  );

  const updateQty = useCallback((id, nextQty) => {
    const qty = Math.max(1, Math.min(100000, parseInt(nextQty, 10) || 1));
    setCart((prev) => prev.map((p) => (p.id === id ? { ...p, qty } : p)));
  }, []);

  const incrementQty = useCallback((id) => {
    setCart((prev) =>
      prev.map((p) => (p.id === id ? { ...p, qty: (parseInt(p.qty, 10) || 1) + 1 } : p))
    );
  }, []);

  const decrementQty = useCallback((id) => {
    setCart((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, qty: Math.max(1, (parseInt(p.qty, 10) || 1) - 1) } : p
      )
    );
  }, []);

  const removeFromCart = useCallback((id) => {
    setCart((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const totalItems = cart.reduce((sum, item) => sum + (parseInt(item.qty, 10) || 1), 0);

  return (
    <QuoteContext.Provider
      value={{
        cart,
        totalItems,
        addToCart,
        updateQty,
        incrementQty,
        decrementQty,
        removeFromCart,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        toast,
        dismissToast,
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
}

export const useQuote = () => useContext(QuoteContext);
