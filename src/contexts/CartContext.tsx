// src/contexts/CartContext.tsx
import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import type { Product } from '../lib/supabase';

type CartEntry = {
  product: Product;
  qty: number;
};

/** Map of product id -> stored quantity (derived from the snapshot map). */
type CartState = Record<string, number>;

type CartContextType = {
  cartItems: CartState;           // id -> qty
  cartArray: CartEntry[];        // for rendering
  totalItems: number;
  addItem: (product: Product, qty?: number) => void;
  removeItem: (product: Product, qty?: number) => void;
  setQuantity: (productId: string, qty: number) => void;
  clearCart: () => void;
};

const STORAGE_KEY = 'skinfinity_cart_v3';
const CartContext = createContext<CartContextType | undefined>(undefined);

function loadCart(): Record<string, CartEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const entries: Record<string, CartEntry> = {};
    for (const [id, value] of Object.entries(parsed)) {
      const entry = value as CartEntry;
      if (
        entry &&
        typeof entry === 'object' &&
        entry.product &&
        typeof entry.product.id === 'string' &&
        typeof entry.product.name === 'string' &&
        typeof entry.qty === 'number' &&
        entry.qty > 0
      ) {
        entries[id] = { product: entry.product, qty: Math.floor(entry.qty) };
      }
    }
    return entries;
  } catch {
    return {};
  }
}

function saveCart(entries: Record<string, CartEntry>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage errors (quota/private mode)
  }
}

/** Clamp qty to available stock (null/undefined stock = unlimited). */
function clampQty(product: Product, qty: number): number {
  const stock = product.stock_quantity;
  if (stock == null || Number.isNaN(stock)) return qty;
  return Math.max(0, Math.min(qty, stock));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Record<string, CartEntry>>(loadCart);

  useEffect(() => {
    saveCart(entries);
  }, [entries]);

  const addItem = (product: Product, qty = 1) => {
    if (!product?.id || qty <= 0) return;
    setEntries((prev) => {
      const current = prev[product.id]?.qty ?? 0;
      const next = clampQty(product, current + qty);
      if (next <= 0) return prev;
      return { ...prev, [product.id]: { product, qty: next } };
    });
  };

  const removeItem = (product: Product, qty = 1) => {
    if (!product?.id) return;
    setEntries((prev) => {
      const current = prev[product.id]?.qty ?? 0;
      const next = current - qty;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[product.id];
        return copy;
      }
      const p = prev[product.id]?.product ?? product;
      return { ...prev, [product.id]: { product: p, qty: next } };
    });
  };

  const setQuantity = (productId: string, qty: number) => {
    if (!productId) return;
    setEntries((prev) => {
      const existing = prev[productId];
      if (!existing) return prev;
      const next = Math.floor(qty);
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return {
        ...prev,
        [productId]: {
          product: existing.product,
          qty: clampQty(existing.product, next),
        },
      };
    });
  };

  const clearCart = () => setEntries({});

  const cartArray = useMemo<CartEntry[]>(
    () => Object.values(entries),
    [entries]
  );

  const cartItems = useMemo<CartState>(() => {
    const map: CartState = {};
    for (const [id, entry] of Object.entries(entries)) map[id] = entry.qty;
    return map;
  }, [entries]);

  const totalItems = useMemo(
    () => cartArray.reduce((sum, entry) => sum + entry.qty, 0),
    [cartArray]
  );

  const value: CartContextType = {
    cartItems,
    cartArray,
    totalItems,
    addItem,
    removeItem,
    setQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
