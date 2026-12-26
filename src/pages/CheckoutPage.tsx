// src/pages/CheckoutPage.tsx
import { useMemo } from 'react';
import { ShoppingBag, AlertTriangle } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { handleProductImageError, productImageSrc } from '../lib/products';

type CheckoutPageProps = {
  onNavigate: (page: string) => void;
};

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Honest demo checkout: shows the order summary. Online payment is not
 * wired up in this build (no orders table/payment provider), so this page
 * does not pretend to place an order.
 */
export default function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const { cartArray, totalItems, clearCart } = useCart();

  const subtotal = useMemo(
    () => cartArray.reduce((sum, { product, qty }) => sum + Number(product.price ?? 0) * qty, 0),
    [cartArray]
  );

  if (cartArray.length === 0) {
    return (
      <div className="min-h-screen bg-white py-20 px-6">
        <div className="max-w-lg mx-auto text-center">
          <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Your cart is empty</h1>
          <p className="text-gray-600 mb-6">Add products to your cart before checking out.</p>
          <button
            onClick={() => onNavigate('home')}
            className="px-6 py-3 rounded-full bg-rose-600 text-white font-medium hover:bg-rose-700 transition"
          >
            Continue shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Checkout</h1>

        <div className="rounded-2xl border bg-gray-50 p-4 flex items-start gap-3 mb-6">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-sm text-gray-700">
            Online payment is not available yet in this build — there is no order or payment system
            behind the scenes. This page shows your order summary so you can review what would be
            purchased.
          </p>
        </div>

        <ul className="divide-y border-t border-b">
          {cartArray.map(({ product, qty }) => (
            <li key={product.id} className="flex items-center gap-4 py-4">
              <img
                src={productImageSrc(product)}
                alt={product.name}
                onError={handleProductImageError}
                className="w-16 h-16 rounded-lg object-cover"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">{product.name}</div>
                <div className="text-sm text-gray-500">
                  {qty} × {inr.format(Number(product.price ?? 0))}
                </div>
              </div>
              <div className="font-semibold text-gray-900">
                {inr.format(Number(product.price ?? 0) * qty)}
              </div>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between py-4">
          <span className="text-gray-600">Subtotal ({totalItems} item{totalItems === 1 ? '' : 's'})</span>
          <span className="text-xl font-bold text-gray-900">{inr.format(subtotal)}</span>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => onNavigate('cart')}
            className="flex-1 border py-3 rounded-full text-gray-700 font-medium hover:bg-gray-50 transition"
          >
            Back to cart
          </button>
          <button
            onClick={() => clearCart()}
            className="flex-1 bg-gray-900 text-white py-3 rounded-full font-medium hover:bg-gray-800 transition"
          >
            Clear cart
          </button>
        </div>
      </div>
    </div>
  );
}
