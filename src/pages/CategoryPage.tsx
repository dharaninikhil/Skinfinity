// src/pages/CategoryPage.tsx
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Product } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import ProductCard from '../components/ProductCard';

type CategoryPageProps = {
  categorySlug: string;
};

export default function CategoryPage({ categorySlug }: CategoryPageProps) {
  const { cartItems, addItem, removeItem } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [products, setProducts] = useState<Product[]>([]);
  const [categoryName, setCategoryName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadProducts() {
      setLoading(true);
      try {
        const { data: category, error: catErr } = await supabase
          .from('categories')
          .select('*')
          .eq('slug', categorySlug)
          .maybeSingle();

        if (catErr) throw catErr;

        if (mounted && category) {
          setCategoryName(category.name);

          const { data: prods, error: prodErr } = await supabase
            .from('products')
            .select('*')
            .eq('category_id', category.id)
            .order('created_at', { ascending: false });

          if (prodErr) throw prodErr;
          if (mounted) setProducts((prods ?? []) as Product[]);
        }
      } catch (e) {
        console.error('Failed to load category products:', e);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      mounted = false;
    };
  }, [categorySlug]);

  const heading = useMemo(() => categoryName ?? categorySlug, [categoryName, categorySlug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 capitalize">{heading}</h1>
          <p className="text-gray-600 mt-2">{products.length} products</p>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No products found in this category.</p>
          </div>
        ) : (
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
        )}
      </div>
    </div>
  );
}
