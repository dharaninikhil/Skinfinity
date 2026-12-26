// src/lib/supabase.ts
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase: SupabaseClient;

if (!url || !anonKey) {
  console.error('Missing Supabase config. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env');
  // Create a dummy client to prevent app crash
  supabase = createClient('https://placeholder.supabase.co', 'placeholder-key');
} else {
  supabase = createClient(url, anonKey);
}

export { supabase };

export type Product = {
  id: string;
  name: string;
  slug?: string;
  price?: number | null;
  is_new?: boolean;
  image_url?: string | null;
  created_at?: string;
  updated_at?: string;
  category_id?: string | null;
  description?: string | null;
  ingredients?: string | null;
  stock_quantity?: number | null;
  short_description?: string | null;
};

export type Category = {
  id: string;
  name: string;
  slug?: string;
  description?: string | null;
  display_order?: number | null;
};

export type SkinConcern = {
  id: string;
  name: string;
  slug?: string;
  description?: string | null;
};

export type Profile = {
  id: string;
  full_name: string | null;
  skin_type: string | null;
  avatar_url?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type WishlistRow = {
  id?: string;
  user_id?: string | null;
  product_id?: string | null;
  product_json?: Product | string | null;
  created_at?: string | null;
};

/** A wishlist entry is either a full product (anonymous/local) or a DB row. */
export type WishlistItem = Product | WishlistRow;

export function isProduct(value: unknown): value is Product {
  return (
    !!value &&
    typeof value === 'object' &&
    typeof (value as Product).id === 'string' &&
    typeof (value as Product).name === 'string'
  );
}

/** Resolve a full Product from any wishlist entry shape (or null). */
export function resolveWishlistProduct(item: unknown): Product | null {
  if (!item || typeof item !== 'object') return null;
  if (isProduct(item)) return item;
  const row = item as WishlistRow;
  if (row.product_json) {
    let parsed: unknown = row.product_json;
    if (typeof parsed === 'string') {
      try {
        parsed = JSON.parse(parsed);
      } catch {
        parsed = null;
      }
    }
    if (isProduct(parsed)) return parsed;
  }
  return null;
}

/** Best-effort product id for any wishlist entry shape. */
export function wishlistItemProductId(item: unknown): string | null {
  if (!item || typeof item !== 'object') return null;
  if (isProduct(item)) return item.id;
  const row = item as WishlistRow;
  if (row.product_id) return row.product_id;
  if (row.product_json) {
    let parsed: unknown = row.product_json;
    if (typeof parsed === 'string') {
      try {
        parsed = JSON.parse(parsed);
      } catch {
        parsed = null;
      }
    }
    if (isProduct(parsed)) return parsed.id;
  }
  return null;
}
