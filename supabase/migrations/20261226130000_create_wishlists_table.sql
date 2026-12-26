/*
  # Wishlists table

  ## Overview
  Adds the `wishlists` table backing the wishlist feature, which the app reads and writes
  through the Supabase client (see src/contexts/WishlistContext.tsx).

  ## New Tables
  ### `wishlists`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users) — owner of the row
  - `product_id` (uuid, references products) — the saved product
  - `product_json` (jsonb) — optimistic snapshot of the product at save time
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on all wishlists rows
  - Authenticated users can only read, insert and delete their own rows
*/

CREATE TABLE IF NOT EXISTS wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  product_json jsonb DEFAULT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id)
);

ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own wishlist"
  ON wishlists FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own wishlist"
  ON wishlists FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own wishlist"
  ON wishlists FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
