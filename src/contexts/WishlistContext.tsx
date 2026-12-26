// src/contexts/WishlistContext.tsx
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, isProduct, wishlistItemProductId } from '../lib/supabase';
import type { Product, WishlistItem, WishlistRow } from '../lib/supabase';
import { useAuth } from './AuthContext';

type WishlistContextValue = {
  items: WishlistItem[];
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

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);

  const emit = useCallback((action: 'add' | 'remove') => {
    try {
      window.dispatchEvent(new CustomEvent('wishlist:changed', { detail: { action } }));
    } catch {
      /* noop */
    }
  }, []);

  const loadLocal = useCallback((): Product[] => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((p) => isProduct(p));
    } catch {
      return [];
    }
  }, []);

  const saveLocal = useCallback((products: Product[]) => {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(products));
    } catch (e) {
      console.warn('wishlist saveLocal failed', e);
    }
  }, []);

  // Load wishlist (server for logged-in; local for anonymous)
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        if (!user) {
          if (mounted) setItems(loadLocal());
          return;
        }

        const { data, error } = await supabase
          .from('wishlists')
          .select('id, product_id, product_json, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Wishlist load error', error);
          if (mounted) setItems([]);
        } else if (mounted) {
          setItems((data ?? []) as WishlistRow[]);
        }
      } catch (e) {
        console.error('Wishlist load unexpected error', e);
        if (mounted) setItems([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [user, loadLocal]);

  const isInWishlist = useCallback(
    (productId?: string | null) => {
      if (!productId) return false;
      return items.some((it) => wishlistItemProductId(it) === productId);
    },
    [items]
  );

  const removeFromList = useCallback((productId: string) => {
    setItems((prev) => prev.filter((it) => wishlistItemProductId(it) !== productId));
  }, []);

  const addToWishlist = useCallback(
    async (product: Product) => {
      if (!product?.id) return;

      // optimistic local update
      setItems((prev) => {
        if (prev.some((it) => wishlistItemProductId(it) === product.id)) return prev;
        return [product, ...prev];
      });

      emit('add');

      if (!user) {
        const cur = loadLocal();
        if (!cur.some((p) => p.id === product.id)) {
          saveLocal([product, ...cur]);
        }
        return;
      }

      try {
        const payload = { user_id: user.id, product_id: product.id, product_json: product };
        const { data, error } = await supabase
          .from('wishlists')
          .insert([payload])
          .select()
          .single();

        if (error) {
          console.error('wishlist insert error', error);
          // rollback optimistic update
          removeFromList(product.id);
        } else if (data) {
          // replace optimistic product with the server row (includes id)
          setItems((prev) => prev.filter((it) => wishlistItemProductId(it) !== product.id));
          setItems((prev) => [data as WishlistRow, ...prev]);
        }
      } catch (e) {
        console.error('addToWishlist unexpected error', e);
      }
    },
    [user, emit, loadLocal, saveLocal, removeFromList]
  );

  const removeFromWishlist = useCallback(
    async (productId: string) => {
      if (!productId) return;

      setItems((prev) => prev.filter((it) => wishlistItemProductId(it) !== productId));
      emit('remove');

      if (!user) {
        const cur = loadLocal();
        saveLocal(cur.filter((p) => p.id !== productId));
        return;
      }

      try {
        const { error } = await supabase
          .from('wishlists')
          .delete()
          .match({ user_id: user.id, product_id: productId });

        if (error) {
          console.error('wishlist delete error', error);
          // reload to resync
          const { data } = await supabase
            .from('wishlists')
            .select('id, product_id, product_json, created_at')
            .eq('user_id', user.id);
          setItems((data ?? []) as WishlistRow[]);
        }
      } catch (e) {
        console.error('removeFromWishlist unexpected error', e);
      }
    },
    [user, emit, loadLocal, saveLocal]
  );

  const clearWishlist = useCallback(async () => {
    if (!user) {
      saveLocal([]);
      setItems([]);
      emit('remove');
      return;
    }

    const { error } = await supabase.from('wishlists').delete().eq('user_id', user.id);
    if (error) console.error('wishlist clear error', error);
    setItems([]);
    emit('remove');
  }, [user, saveLocal, emit]);

  const toggleWishlist = useCallback(
    async (product: Product) => {
      if (!product?.id) return;
      if (isInWishlist(product.id)) await removeFromWishlist(product.id);
      else await addToWishlist(product);
    },
    [addToWishlist, removeFromWishlist, isInWishlist]
  );

  return (
    <WishlistContext.Provider value={{ items, isInWishlist, toggleWishlist, addToWishlist, removeFromWishlist, clearWishlist, loading }}>
      {children}
    </WishlistContext.Provider>
  );
}
