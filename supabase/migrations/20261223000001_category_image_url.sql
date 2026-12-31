-- Add optional admin-managed image URL for domain/category showcase cards
-- (used on the homepage "Explore by domain" section).
alter table public.categories
  add column if not exists image_url text;
