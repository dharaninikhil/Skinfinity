// src/pages/ConcernPage.tsx
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Product, SkinConcern } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import ProductCard from '../components/ProductCard';

type ConcernPageProps = {
  concernSlug: string; // slug or human string
};

export default function ConcernPage({ concernSlug }: ConcernPageProps) {
  const { cartItems, addItem, removeItem } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [products, setProducts] = useState<Product[]>([]);
  const [concern, setConcern] = useState<SkinConcern | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchConcernAndProducts = async () => {
      setLoading(true);
      setErrorMsg(null);
      setProducts([]);
      setConcern(null);

      try {
        // Try exact slug
        const { data: bySlug, error: slugError } = await supabase
          .from('skin_concerns')
          .select('*')
          .eq('slug', concernSlug)
          .maybeSingle();
        if (slugError) throw slugError;

        let concernData: SkinConcern | null = bySlug ?? null;

        // Try normalized slug
        if (!concernData) {
          const normalized = String(concernSlug).trim().toLowerCase().replace(/\s+/g, '-');
          const { data: byNormalized, error: e2 } = await supabase
            .from('skin_concerns')
            .select('*')
            .eq('slug', normalized)
            .maybeSingle();
          if (e2) throw e2;
          concernData = byNormalized ?? null;
        }

        // Try case-insensitive name match
        if (!concernData) {
          const { data: byName, error: e3 } = await supabase
            .from('skin_concerns')
            .select('*')
            .ilike('name', `%${concernSlug}%`)
            .maybeSingle();
          if (e3) throw e3;
          concernData = byName ?? null;
        }

        if (!concernData) {
          if (mounted) {
            setErrorMsg(
              `Could not find concern "${concernSlug}". Try using the concern slug (e.g. "sensitive-skin").`
            );
            setLoading(false);
          }
          return;
        }

        if (mounted) setConcern(concernData);

        // fetch product_concerns rows for this concern
        const { data: productConcerns, error: pcErr } = await supabase
          .from('product_concerns')
          .select('product_id')
          .eq('concern_id', concernData.id);

        if (pcErr) throw pcErr;

        if (productConcerns && productConcerns.length > 0) {
          const productIds = productConcerns
            .map((pc) => pc.product_id)
            .filter((id): id is string => typeof id === 'string');

          if (productIds.length > 0) {
            const { data: productsData, error: productsErr } = await supabase
              .from('products')
              .select('*')
              .in('id', productIds)
              .order('created_at', { ascending: false });

            if (productsErr) throw productsErr;
            if (mounted) setProducts((productsData ?? []) as Product[]);
          }
        }
      } catch (err) {
        console.error('Error fetching concern/products:', err);
        if (mounted) {
          setErrorMsg(err instanceof Error ? err.message : 'Unexpected error');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchConcernAndProducts();
    return () => {
      mounted = false;
    };
  }, [concernSlug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900" />
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="max-w-xl text-center">
          <p className="text-red-600 mb-4">{errorMsg}</p>
          <p className="text-gray-600">
            Tip: use the concern slug in the URL (example:{' '}
            <code className="bg-gray-100 px-2 py-1 rounded">sensitive-skin</code>) or check the
            Admin → Skin Concerns table for the exact slug.
          </p>
        </div>
      </div>
    );
  }

  if (!concern) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Concern not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-gradient-to-br from-blue-50 to-rose-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-light text-gray-900 mb-4">{concern.name}</h1>
          <p className="text-lg text-gray-600 max-w-2xl">{concern.description}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {products.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-600">No products available for this concern yet.</p>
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
