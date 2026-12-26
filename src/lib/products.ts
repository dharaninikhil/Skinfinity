// src/lib/products.ts
// Shared helpers for product imagery (fallbacks + safe handlers).
import type { SyntheticEvent } from 'react';
import type { Product } from './supabase';

export const PRODUCT_IMAGE_FALLBACK = '/assets/placeholder/product.svg';

/** Resolve the image for a product with a graceful fallback. */
export function productImageSrc(product: Product): string {
  return product.image_url?.trim() ? product.image_url : PRODUCT_IMAGE_FALLBACK;
}

/**
 * onError handler: swap a broken product image for the placeholder once.
 * Safe to call multiple times (prevents fallback loops).
 */
export function handleProductImageError(
  e: SyntheticEvent<HTMLImageElement, Event>
): void {
  const el = e.currentTarget;
  if (el.dataset.fallbackApplied) return;
  el.dataset.fallbackApplied = '1';
  el.src = PRODUCT_IMAGE_FALLBACK;
}
