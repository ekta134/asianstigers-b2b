import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('at_po_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('at_po_cart', JSON.stringify(items));
  }, [items]);

  const addItem = (product, qty = 1) => {
    const addQty = Math.max(1, Number(qty) || 1);
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === product._id);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + addQty };
        return next;
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          sku: product.sku || '',
          price: Number(product.price) || 0,
          image: product.images?.[0] || '',
          quantity: addQty,
        },
      ];
    });
  };

  const updateQty = (productId, qty) => {
    if (qty <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i)));
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => setItems([]);

  const grandTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, isOpen, setIsOpen, addItem, updateQty, removeItem, clearCart, grandTotal, totalCount }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);