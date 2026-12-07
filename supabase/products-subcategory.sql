-- Optional second level under a product category (e.g. Acessorios › Oculos).
-- Run once in the Supabase SQL editor before saving products with a subcategory.
alter table public.products add column if not exists subcategory text;
