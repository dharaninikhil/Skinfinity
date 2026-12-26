// src/pages/WishlistPage.tsx
import { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../contexts/WishlistContext';
import { useCart } from '../contexts/CartContext';
import { supabase, wishlistItemProductId, resolveWishlistProduct } from '../lib/supabase';
import type { Product } from '../lib/supabase';

export default function WishlistPage() {
  const { items, toggleWishlist, clearWishlist, loading: wishlistLoading } = useWishlist();
  const { addItem, removeItem, cartItems } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;

    async function loadProducts() {
      setLoading(true);
      try {
        if (!items || items.length === 0) {
          if (mounted) setProducts([]);
          return;
        }

        const directProducts: Product[] = [];
        const missingIds: string[] = [];

        for (const row of items) {
          const direct = resolveWishlistProduct(row);
          if (direct) {
            directProducts.push(direct);
          } else {
            const pid = wishlistItemProductId(row);
            if (pid) missingIds.push(pid);
          }
        }

        let fetched: Product[] = [];
        if (missingIds.length > 0) {
          const { data } = await supabase
            .from('products')
            .select('*')
            .in('id', missingIds);
          if (data) fetched = data as Product[];
        }

        const byId = new Map<string, Product>();
        for (const p of [...directProducts, ...fetched]) {
          if (p && p.id) byId.set(p.id, p);
        }

        // Keep the same order as the wishlist
        const ordered: Product[] = [];
        for (const row of items) {
          const pid = wishlistItemProductId(row);
          const p = resolveWishlistProduct(row) ?? (pid ? byId.get(pid) : undefined);
          if (p && !ordered.some((existing) => existing.id === p.id)) ordered.push(p);
        }

        if (mounted) setProducts(ordered);
      } catch (e) {
        console.error('WishlistPage load error', e);
        if (mounted) setProducts([]);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      mounted = false;
    };
  }, [items]);

  // Clear wishlist: remove every row the user owns (local list for anonymous users).
  const handleClearWishlist = async () => {
    setLoading(true);
    try {
      await clearWishlist();
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const qtyFor = (p: Product) => cartItems[p.id] ?? 0;

  if (wishlistLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900" />
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
        <h2 className="text-3xl font-semibold text-gray-800 mb-3">Your wishlist is empty</h2>
        <p className="text-gray-600 max-w-sm">
          Tap the ❤️ icon on products to save them here for later.
        </p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">No visible products</h2>
        <p className="text-gray-600 max-w-md mb-4">
          You have items in your wishlist, but we couldn’t display product details. This can
          happen if product records were removed or if the server blocked reading products.
        </p>
        <div className="mt-2">
          <button
            onClick={handleClearWishlist}
            className="inline-flex items-center px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition"
          >
            Clear wishlist
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-4xl font-bold text-gray-900">Your Wishlist</h1>
          <div className="flex items-center gap-3">
            <button
              onClick={handleClearWishlist}
              className="inline-flex items-center px-3 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition"
              title="Remove all items from your wishlist"
            >
              Clear wishlist
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              qty={qtyFor(product)}
              onAdd={(p) => addItem(p, 1)}
              onRemove={(p) => removeItem(p, 1)}
              onToggleWishlist={(p) => toggleWishlist(p)}
              isWished
            />
          ))}
        </div>
      </div>
    </div>
  );
}
