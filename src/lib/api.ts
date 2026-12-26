// src/lib/api.ts
// Typed REST client for the Skinfinity Java/Spring Boot backend.
//
// Everything the UI talks to the backend goes through this module:
//   products, categories, skin concerns, search, auth, wishlist, profile,
//   health. Cart state stays local-first (see CartContext), not via the API.

const BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

const TOKEN_KEY = 'skinfinity_token';

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // ignore storage errors (private mode)
  }
}

export function clearToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  auth?: boolean;
};

async function request<T>(path: string, { method = 'GET', body, auth = false }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Could not reach the Skinfinity backend. Is it running?');
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  let data: unknown = undefined;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = undefined;
    }
  }

  if (!response.ok) {
    const message =
      (data as { message?: string } | undefined)?.message ??
      `Request failed (${response.status})`;
    throw new ApiError(response.status, message);
  }

  return data as T;
}

// ---------------------------------------------------------------------------
// Shared types (match the backend DTO shapes, serialized as snake_case)
// ---------------------------------------------------------------------------

export type Product = {
  id: string;
  name: string;
  slug?: string | null;
  description?: string | null;
  short_description?: string | null;
  price?: number | null;
  image_url?: string | null;
  ingredients?: string | null;
  how_to_use?: string | null;
  is_new?: boolean;
  stock_quantity?: number | null;
  category?: Category | null;
  created_at?: string | null;
};

export type Category = {
  id: string;
  name: string;
  slug?: string | null;
  description?: string | null;
  display_order?: number | null;
  created_at?: string | null;
};

export type SkinConcern = {
  id: string;
  name: string;
  slug?: string | null;
  description?: string | null;
  display_order?: number | null;
  created_at?: string | null;
};

export type Profile = {
  id: string;
  email?: string | null;
  full_name?: string | null;
  skin_type?: string | null;
  avatar_url?: string | null;
  role?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type AuthUser = {
  id: string;
  email: string;
  full_name?: string | null;
  skin_type?: string | null;
  role?: string | null;
};

export type AuthResponse = {
  token: string;
  user: AuthUser;
};

export type WishlistEntry = {
  id: string;
  product_id: string;
  product?: Product;
  created_at?: string | null;
};

export type CartLineItem = {
  id: string;
  product: Product;
  quantity: number;
};

export type ConcernWithProducts = {
  concern: SkinConcern;
  products: Product[];
};

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

export const productsApi = {
  list: () => request<Product[]>('/api/products'),
  newArrivals: () => request<Product[]>('/api/products/new'),
  get: (id: string) => request<Product>(`/api/products/${id}`),
  search: (q: string) =>
    request<Product[]>(`/api/products/search?q=${encodeURIComponent(q)}`),
};

export const categoriesApi = {
  list: () => request<Category[]>('/api/categories'),
  get: (slug: string) => request<Category>(`/api/categories/${encodeURIComponent(slug)}`),
  products: (slug: string) =>
    request<Product[]>(`/api/categories/${encodeURIComponent(slug)}/products`),
};

export const concernsApi = {
  list: () => request<SkinConcern[]>('/api/concerns'),
  get: (slug: string) =>
    request<ConcernWithProducts>(`/api/concerns/${encodeURIComponent(slug)}`),
};

export const authApi = {
  login: (email: string, password: string) =>
    request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    }),
  register: (email: string, password: string, fullName: string, skinType: string) =>
    request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: { email, password, full_name: fullName, skin_type: skinType },
    }),
  me: () => request<AuthUser>('/api/auth/me', { auth: true }),
};

export const profileApi = {
  get: () => request<Profile>('/api/profile', { auth: true }),
  update: (fullName: string, skinType: string) =>
    request<Profile>('/api/profile', {
      method: 'PUT',
      auth: true,
      body: { full_name: fullName, skin_type: skinType },
    }),
};

export const wishlistApi = {
  list: () => request<WishlistEntry[]>('/api/wishlist', { auth: true }),
  add: (productId: string) =>
    request<WishlistEntry>(`/api/wishlist/${productId}`, { method: 'POST', auth: true }),
  remove: (productId: string) =>
    request<void>(`/api/wishlist/${productId}`, { method: 'DELETE', auth: true }),
  clear: () => request<void>('/api/wishlist', { method: 'DELETE', auth: true }),
};

export const cartApi = {
  list: () => request<CartLineItem[]>('/api/cart', { auth: true }),
  setQuantity: (productId: string, quantity: number) =>
    request<CartLineItem>('/api/cart/items', {
      method: 'POST',
      auth: true,
      body: { product_id: productId, quantity },
    }),
  remove: (productId: string) =>
    request<void>(`/api/cart/items/${productId}`, { method: 'DELETE', auth: true }),
  clear: () => request<void>('/api/cart', { method: 'DELETE', auth: true }),
};
