import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { validateCoupon } from '../services/couponService';
import { useAuth } from './AuthContext';

const CART_STORAGE_KEY = 'shopnest_cart';
const COUPON_STORAGE_KEY = 'shopnest_coupon';
const CartContext = createContext(null);

function readStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    localStorage.removeItem(CART_STORAGE_KEY);
    return [];
  }
}

function readStoredCoupon() {
  try {
    const raw = localStorage.getItem(COUPON_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(COUPON_STORAGE_KEY);
    return null;
  }
}

export function CartProvider({ children }) {
  const { token } = useAuth();
  const [items, setItems] = useState(() => readStoredCart());
  const [appliedCoupon, setAppliedCoupon] = useState(() => readStoredCoupon());
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [items]);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [appliedCoupon]);

  const addToCart = useCallback((product, requestedQty = 1) => {
    if (!product || !product._id || Number(product.stock) <= 0) {
      return { added: false, reason: 'Out of stock' };
    }
    const qtyToAdd = Math.max(1, Number(requestedQty) || 1);
    const currentItems = itemsRef.current;
    const existing = currentItems.find((item) => item._id === product._id);

    if (existing) {
      const nextQty = Math.min(product.stock, existing.quantity + qtyToAdd);
      if (nextQty === existing.quantity) {
        return { added: false, reason: `Maximum available stock (${product.stock}) reached` };
      }
      const nextItems = currentItems.map((item) =>
        item._id === product._id
          ? {
              ...item,
              name: product.name,
              price: product.price,
              imageUrl: product.imageUrl,
              category: product.category,
              stock: product.stock,
              quantity: nextQty,
            }
          : item
      );
      itemsRef.current = nextItems;
      setItems(nextItems);
      return { added: true, reason: null };
    }

    const initialQty = Math.min(product.stock, qtyToAdd);
    const nextItems = [
      ...currentItems,
      {
        _id: product._id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        category: product.category,
        stock: product.stock,
        quantity: initialQty,
      },
    ];
    itemsRef.current = nextItems;
    setItems(nextItems);
    return { added: true, reason: null };
  }, []);

  const updateQuantity = useCallback((productId, nextQuantity) => {
    const parsed = Number(nextQuantity);
    if (!Number.isFinite(parsed)) return;

    setItems((prev) => {
      if (parsed <= 0) {
        return prev.filter((item) => item._id !== productId);
      }
      return prev.map((item) => {
        if (item._id !== productId) return item;
        const maxAllowed = typeof item.stock === 'number' && item.stock > 0 ? item.stock : parsed;
        return { ...item, quantity: Math.min(maxAllowed, Math.floor(parsed)) };
      });
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item._id !== productId));
  }, []);

  const syncCartWithCatalog = useCallback((catalogProducts) => {
    if (!Array.isArray(catalogProducts)) return;
    const byId = new Map(catalogProducts.map((p) => [p._id, p]));
    setItems((prev) =>
      prev
        .map((item) => {
          const live = byId.get(item._id);
          if (!live) return null;
          return {
            ...item,
            name: live.name,
            price: live.price,
            imageUrl: live.imageUrl,
            category: live.category,
            stock: live.stock,
            quantity: live.stock > 0 ? Math.min(item.quantity, live.stock) : item.quantity,
          };
        })
        .filter(Boolean)
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupon(null);
  }, []);

  const applyCoupon = useCallback(async (code) => {
    const currentItems = itemsRef.current;
    if (!currentItems.length) {
      throw new Error('Add items to your cart before applying a coupon.');
    }
    const payloadProducts = currentItems.map((item) => ({
      product: item._id,
      quantity: item.quantity,
    }));
    const res = await validateCoupon({ code: code.trim(), products: payloadProducts });
    const nextCoupon = {
      ...res.coupon,
      discountAmount: res.discountAmount,
    };
    setAppliedCoupon(nextCoupon);
    return nextCoupon;
  }, []);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0),
    [items]
  );

  // Re-validate applied coupon whenever cart items/subtotal changes
  useEffect(() => {
    if (!appliedCoupon?.code) return;
    if (!items.length) {
      setAppliedCoupon(null);
      return;
    }

    let active = true;
    const payloadProducts = items.map((item) => ({
      product: item._id,
      quantity: item.quantity,
    }));

    validateCoupon({ code: appliedCoupon.code, products: payloadProducts })
      .then((res) => {
        if (!active) return;
        setAppliedCoupon({
          ...res.coupon,
          discountAmount: res.discountAmount,
        });
      })
      .catch(() => {
        if (!active) return;
        setAppliedCoupon(null);
      });

    return () => {
      active = false;
    };
  }, [items, appliedCoupon?.code, token]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || !items.length) return 0;
    return Math.min(Number(appliedCoupon.discountAmount || 0), Math.max(0, subtotal - 1));
  }, [appliedCoupon, items.length, subtotal]);

  const total = useMemo(
    () => Math.max(0, subtotal - discountAmount),
    [subtotal, discountAmount]
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      subtotal,
      discountAmount,
      total,
      appliedCoupon,
      addToCart,
      updateQuantity,
      removeFromCart,
      syncCartWithCatalog,
      applyCoupon,
      removeCoupon,
      clearCart,
    }),
    [
      items,
      totalItems,
      subtotal,
      discountAmount,
      total,
      appliedCoupon,
      addToCart,
      updateQuantity,
      removeFromCart,
      syncCartWithCatalog,
      applyCoupon,
      removeCoupon,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
