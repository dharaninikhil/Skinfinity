// src/contexts/WishlistContext.tsx
// Wishlist backed by the Skinfinity Spring Boot backend when signed in,
// with an anonymous localStorage fallback (same as the cart).
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { wishlistApi } from '../lib/api';
import type { Product } from '../lib/api';
import { useAuth } from './AuthContext';

type WishlistContextValue = {
  items: Product[];
  isInWishlist: (productId?: string | null) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;
  addToWishlist: (product: Product) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  clearWishlist: () => Promise<void>;
  loading: boolean;
};

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);
const LOCAL_KEY = 'skin_wishlist';

export const useWishlist = (): WishlistContextValue => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};

function isProduct(value: unknown): value is Product {
  return (
    !!value &&
    typeof value === 'object' &&
    typeof (value as Product).id === 'string' &&
    typeof (value as Product).name === 'string'
  );
}

function loadLocal(): Product[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((p) => isProduct(p));
  } catch {
    return [];
  }
}

function saveLocal(products: Product[]) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(products));
  } catch {
    // ignore storage errors (quota/private mode)
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const emit = useCallback((action: 'add' | 'remove') => {
    try {
      window.dispatchEvent(new CustomEvent('wishlist:changed', { detail: { action } }));
    } catch {
      /* noop */
    }
  }, []);

  const loadFromServer = useCallback(async () => {
    try {
      const entries = await wishlistApi.list();
      const products = entries
        .map((e) => (e.product ?? null) as Product | null)
        .filter((p): p is Product => p !== null && isProduct(p));
      setItems(products);
    } catch (e) {
      console.error('Wishlist load error', e);
      setItems([]);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        if (!user) {
          if (mounted) setItems(loadLocal());
          return;
        }
        await loadFromServer();
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [user, loadFromServer]);

  const isInWishlist = useCallback(
    (productId?: string | null) => {
      if (!productId) return false;
      return items.some((p) => p.id === productId);
    },
    [items]
  );

  const addToWishlist = useCallback(
    async (product: Product) => {
      if (!product?.id) return;

      // optimistic local update
      setItems((prev) => (prev.some((p) => p.id === product.id) ? prev : [product, ...prev]));
      emit('add');

      if (!user) {
        const cur = loadLocal();
        if (!cur.some((p) => p.id === product.id)) saveLocal([product, ...cur]);
        return;
      }

      try {
        await wishlistApi.add(product.id);
        // Replace optimistic state with the authoritative server view.
        await loadFromServer();
      } catch (e) {
        console.error('addToWishlist error', e);
        // rollback optimistic update
        setItems((prev) => prev.filter((p) => p.id !== product.id));
      }
    },
    [user, emit, loadFromServer]
  );

  const removeFromWishlist = useCallback(
    async (productId: string) => {
      if (!productId) return;

      setItems((prev) => prev.filter((p) => p.id !== productId));
      emit('remove');

      if (!user) {
        const cur = loadLocal();
        saveLocal(cur.filter((p) => p.id !== productId));
        return;
      }

      try {
        await wishlistApi.remove(productId);
      } catch (e) {
        console.error('removeFromWishlist error', e);
        await loadFromServer();
      }
    },
    [user, emit, loadFromServer]
  );

  const clearWishlist = useCallback(async () => {
    if (!user) {
      saveLocal([]);
      setItems([]);
      emit('remove');
      return;
    }

    try {
      await wishlistApi.clear();
    } catch (e) {
      console.error('clearWishlist error', e);
    } finally {
      setItems([]);
      emit('remove');
    }
  }, [user, emit]);

  const toggleWishlist = useCallback(
    async (product: Product) => {
      if (!product?.id) return;
      if (isInWishlist(product.id)) await removeFromWishlist(product.id);
      else await addToWishlist(product);
    },
    [addToWishlist, removeFromWishlist, isInWishlist]
  );

  return (
    <WishlistContext.Provider
      value={{ items, isInWishlist, toggleWishlist, addToWishlist, removeFromWishlist, clearWishlist, loading }}
    >
      {children}
    </WishlistContext.Provider>
  );
}
