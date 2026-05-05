import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const stored = localStorage.getItem('cart');
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      return parsed
        .map(item => ({ ...item, _id: item._id || item.id || item.productId }))
        .filter(item => item._id);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (items.some(i => !i._id)) {
      setItems(prev => prev.filter(i => i._id));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const addItem = (product, qty = 1) => {
    setItems(prev => {
      const price = Number(product.price) || 0;
      const id = product._id || product.id;
      const existing = prev.find(i => (i._id || i.id) === id);
      if (existing) {
        toast.success('Quantity updated');
        return prev.map(i => (i._id || i.id) === id ? { ...i, qty: i.qty + qty } : i);
      }
      toast.success('Added to cart!');
      return [...prev, { ...product, _id: id, price, qty }];
    });
  };

  const removeItem = (id) => {
    setItems(prev => prev.filter(i => (i._id || i.id) !== id));
    toast.success('Removed from cart');
  };

  const updateQty = (id, qty) => {
    if (qty < 1) return removeItem(id);
    setItems(prev => prev.map(i => (i._id || i.id) === id ? { ...i, qty } : i));
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((sum, i) => sum + (Number(i.price) || 0) * (Number(i.qty) || 0), 0);
  const count = items.reduce((sum, i) => sum + (Number(i.qty) || 0), 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
