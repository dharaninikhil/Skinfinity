// src/pages/WishlistPage.tsx
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../contexts/WishlistContext';
import { useCart } from '../contexts/CartContext';
import type { Product } from '../lib/api';

export default function WishlistPage() {
  const { items, toggleWishlist, clearWishlist, loading: wishlistLoading } = useWishlist();
  const { addItem, removeItem, cartItems } = useCart();

  const products: Product[] = items;

  const handleClearWishlist = async () => {
    await clearWishlist();
  };

  const qtyFor = (p: Product) => cartItems[p.id] ?? 0;

  if (wishlistLoading) {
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
