import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'guest_rental_cart';

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const syncWithBackend = useCallback(async () => {
    setCartLoading(true);
    try {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        const mergePayload = guestItems.map((item) => ({
          bookId: item.book._id,
          format: item.format,
          quantity: item.quantity,
        }));
        const merged = await apiRequest('/api/cart/merge', {
          method: 'POST',
          body: JSON.stringify({ items: mergePayload }),
        });
        localStorage.removeItem(GUEST_CART_KEY);
        setItems(merged.cart?.items || []);
      } else {
        const data = await apiRequest('/api/cart');
        setItems(data.cart?.items || []);
      }
    } catch (err) {
      console.error('Failed to sync cart:', err.message);
    } finally {
      setCartLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (user) {
      syncWithBackend();
    } else {
      setItems(readGuestCart());
    }
  }, [user, authLoading, syncWithBackend]);

  async function addToCart(book, format, quantity = 1) {
    const qty = Math.max(1, Number(quantity) || 1);
    if (!format) {
      throw new Error('Please select a book format.');
    }

    if (user) {
      const data = await apiRequest('/api/cart', {
        method: 'POST',
        body: JSON.stringify({ bookId: book._id, format, quantity: qty }),
      });
      setItems(data.cart?.items || []);
      return;
    }

    const guestItems = readGuestCart();
    const existingIndex = guestItems.findIndex(
      (item) => item.book._id === book._id && item.format === format
    );
    const otherFormatQty = guestItems.reduce((sum, item) => {
      if (item.book._id === book._id && item.format !== format) {
        return sum + item.quantity;
      }
      return sum;
    }, 0);
    const currentQty = existingIndex >= 0 ? guestItems[existingIndex].quantity : 0;

    if (book.availableCopies < 1) {
      throw new Error(`"${book.title}" currently has no available copies.`);
    }
    if (otherFormatQty + currentQty + qty > book.availableCopies) {
      throw new Error(
        `Only ${book.availableCopies} copies of "${book.title}" are available.`
      );
    }

    if (existingIndex >= 0) {
      guestItems[existingIndex].quantity += qty;
      guestItems[existingIndex].book = book;
    } else {
      guestItems.push({ book, format, quantity: qty });
    }

    writeGuestCart(guestItems);
    setItems([...guestItems]);
  }

  async function updateQuantity(bookId, format, quantity) {
    const qty = Number(quantity);

    if (user) {
      const data = await apiRequest('/api/cart/item', {
        method: 'PUT',
        body: JSON.stringify({ bookId, format, quantity: qty }),
      });
      setItems(data.cart?.items || []);
      return;
    }

    const guestItems = readGuestCart();
    const index = guestItems.findIndex(
      (item) => item.book._id === bookId && item.format === format
    );
    if (index === -1) return;

    if (qty <= 0) {
      guestItems.splice(index, 1);
    } else {
      const targetBook = guestItems[index].book;
      const otherFormatQty = guestItems.reduce((sum, item) => {
        if (item.book._id === bookId && item.format !== format) {
          return sum + item.quantity;
        }
        return sum;
      }, 0);

      if (otherFormatQty + qty > targetBook.availableCopies) {
        throw new Error(
          `Only ${targetBook.availableCopies} copies of "${targetBook.title}" are available.`
        );
      }
      guestItems[index].quantity = qty;
    }

    writeGuestCart(guestItems);
    setItems([...guestItems]);
  }

  async function removeItem(bookId, format) {
    if (user) {
      const data = await apiRequest('/api/cart/item', {
        method: 'DELETE',
        body: JSON.stringify({ bookId, format }),
      });
      setItems(data.cart?.items || []);
      return;
    }

    const updated = readGuestCart().filter(
      (item) => !(item.book._id === bookId && item.format === format)
    );
    writeGuestCart(updated);
    setItems(updated);
  }

  async function clearCart() {
    if (user) {
      const data = await apiRequest('/api/cart', { method: 'DELETE' });
      setItems(data.cart?.items || []);
      return;
    }

    localStorage.removeItem(GUEST_CART_KEY);
    setItems([]);
  }

  function resetLocalCartAfterCheckout() {
    localStorage.removeItem(GUEST_CART_KEY);
    setItems([]);
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        cartLoading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        resetLocalCartAfterCheckout,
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
