import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CartContext, maxQuantityFor } from "./cart";

const STORAGE_KEY = "cart-v1";

const readCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter((item) => item?._id && item.quantity > 0) : [];
  } catch {
    return [];
  }
};

/** Cart kept in this browser (survives reloads and logins); checkout happens on the server. */
const CartProvider = ({ children }) => {
  const [items, setItemsState] = useState(readCart);
  const [isOpen, setIsOpen] = useState(false);
  // Latest items, readable synchronously (addItem reports how many copies it really added).
  const itemsRef = useRef(items);
  const setItems = useCallback((update) => {
    const next = typeof update === "function" ? update(itemsRef.current) : update;
    itemsRef.current = next;
    setItemsState(next);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage blocked: the cart still works until the page is closed */
    }
  }, [items]);

  // Keep carts in other tabs in step.
  useEffect(() => {
    const onStorage = (e) => e.key === STORAGE_KEY && setItems(readCart());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [setItems]);

  /** Adds `quantity` copies; returns how many were actually added (stock may limit it). */
  const addItem = useCallback(
    (book, quantity = 1) => {
      const current = itemsRef.current;
      const existing = current.find((item) => item._id === book._id);
      const have = existing?.quantity || 0;
      const next = Math.min(maxQuantityFor(book), have + quantity);
      if (next <= have) return 0;
      const { _id, title, author, price, image_url } = book;
      const line = { _id, title, author, price: Number(price) || 0, image_url, quantity: next };
      setItems(existing ? current.map((item) => (item._id === _id ? line : item)) : [...current, line]);
      return next - have;
    },
    [setItems]
  );

  const setQuantity = useCallback(
    (id, quantity) =>
      setItems((current) =>
        quantity <= 0
          ? current.filter((item) => item._id !== id)
          : current.map((item) => (item._id === id ? { ...item, quantity } : item))
      ),
    [setItems]
  );

  const removeItem = useCallback((id) => setItems((current) => current.filter((item) => item._id !== id)), [setItems]);
  const clearCart = useCallback(() => setItems([]), [setItems]);

  const value = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
    return {
      items,
      count,
      subtotal,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      quantityOf: (id) => items.find((item) => item._id === id)?.quantity || 0,
    };
  }, [items, isOpen, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartProvider;
