import { createContext, useContext } from "react";

export const CartContext = createContext(null);

// Same per-book limit the server applies to one order line.
export const MAX_PER_BOOK = 10;

// Most copies of `book` that may be in the cart: what's in stock, capped per order.
export const maxQuantityFor = (book) =>
  Math.max(0, Math.min(MAX_PER_BOOK, Number(book?.stock?.quantity ?? MAX_PER_BOOK)));

/** { items, count, subtotal, addItem, setQuantity, removeItem, clearCart, isOpen, openCart, closeCart, quantityOf } */
export const useCart = () => useContext(CartContext);
