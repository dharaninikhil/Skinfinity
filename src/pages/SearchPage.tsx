// src/pages/SearchPage.tsx
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Search, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Product } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import ProductCard from '../components/ProductCard';

type SearchPageProps = {
  query: string;
  onNavigate: (page: string) => void;
};

export default function SearchPage({ query, onNavigate }: SearchPageProps) {
  const [searchInput, setSearchInput] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { cartItems, addItem, removeItem } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const decodedQuery = useMemo(() => {
    try {
      return decodeURIComponent(query);
    } catch {
      return query;
    }
  }, [query]);

  useEffect(() => {
    setSearchInput(decodedQuery);
  }, [decodedQuery]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const q = decodedQuery.trim();
      if (!q) {
        setProducts([]);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const escaped = q.replace(/[%_]/g, "");
        const { data, error: fetchError } = await supabase
          .from('products')
          .select('*')
          .or(`name.ilike.%${escaped}%,short_description.ilike.%${escaped}%,description.ilike.%${escaped}%`)
          .order('created_at', { ascending: false })
          .limit(24);

        if (fetchError) throw fetchError;
        if (mounted) setProducts((data ?? []) as Product[]);
      } catch (e) {
        console.error('Search failed:', e);
        if (mounted) {
          setProducts([]);
          setError('Could not load search results. Please try again later.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [decodedQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    onNavigate(q ? `search-${encodeURIComponent(q)}` : 'search');
  };

  const clearSearch = () => {
    setSearchInput('');
    onNavigate('search');
  };

  return (
    <div className="min-h-screen bg-white py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Search</h1>

        <form onSubmit={handleSubmit} className="relative max-w-xl mb-8">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products, e.g. serum, sunscreen…"
            className="w-full pl-4 pr-12 py-3 rounded-full border text-sm focus:ring-2 focus:ring-rose-200 focus:border-rose-300"
            aria-label="Search products"
          />
          {searchInput && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gray-900" />
          </div>
        ) : error ? (
          <p className="text-red-600 py-12 text-center">{error}</p>
        ) : decodedQuery.trim() === '' ? (
          <div className="text-center py-16 text-gray-500">
            <Search className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg">Type a product name, description or concern above to search.</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <p className="text-lg mb-2">No products found for “{decodedQuery}”.</p>
            <p className="text-sm">Try a different term, e.g. “sunscreen” or “serum”.</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-4">
              {products.length} result{products.length === 1 ? '' : 's'} for “{decodedQuery}”
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  qty={cartItems[product.id] ?? 0}
                  onAdd={(p) => addItem(p, 1)}
                  onRemove={(p) => removeItem(p, 1)}
                  onToggleWishlist={(p) => toggleWishlist(p)}
                  isWished={isInWishlist(product.id)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
