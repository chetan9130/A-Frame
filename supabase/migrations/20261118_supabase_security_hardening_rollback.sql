-- ==============================================================================
-- SUPABASE SECURITY HARDENING ROLLBACK SCRIPT
-- Project: BombShelters.com (Next.js 14)
-- Date: 2026-11-18
-- Usage: Run this script only if you need to revert the security hardening migration.
-- ==============================================================================

-- 1. Drop hardening policies
DROP POLICY IF EXISTS "Public read active products" ON public.products;
DROP POLICY IF EXISTS "Public read active product variants" ON public.product_variants;
DROP POLICY IF EXISTS "Public read active product media" ON public.product_media;
DROP POLICY IF EXISTS "Public read published collections" ON public.collections;
DROP POLICY IF EXISTS "Public read product collections" ON public.product_collections;
DROP POLICY IF EXISTS "Public read published floor plans" ON public.floor_plans;
DROP POLICY IF EXISTS "Public read active pricing rules" ON public.pricing_rules;
DROP POLICY IF EXISTS "Public read global settings" ON public.global_settings;
DROP POLICY IF EXISTS "Public read published pages" ON public.pages;
DROP POLICY IF EXISTS "Public read visible page sections" ON public.page_sections;
DROP POLICY IF EXISTS "Public read published blog posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Public read active faqs" ON public.faqs;
DROP POLICY IF EXISTS "Public read approved reviews" ON public.reviews;
DROP POLICY IF EXISTS "Public read published videos" ON public.videos;
DROP POLICY IF EXISTS "Public read redirects" ON public.redirects;

-- 2. Restore prior permissive policies
DROP POLICY IF EXISTS "Public read blog posts" ON public.blog_posts;
CREATE POLICY "Public read blog posts" ON public.blog_posts FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Public read collections" ON public.collections;
CREATE POLICY "Public read collections" ON public.collections FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Public read faqs" ON public.faqs;
CREATE POLICY "Public read faqs" ON public.faqs FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Public read floor plans" ON public.floor_plans;
CREATE POLICY "Public read floor plans" ON public.floor_plans FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Public read pages" ON public.pages;
CREATE POLICY "Public read pages" ON public.pages FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Public read product collections" ON public.product_collections;
CREATE POLICY "Public read product collections" ON public.product_collections FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Public read product media" ON public.product_media;
CREATE POLICY "Public read product media" ON public.product_media FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Public read product variants" ON public.product_variants;
CREATE POLICY "Public read product variants" ON public.product_variants FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Public read active products" ON public.products;
CREATE POLICY "Public read active products" ON public.products FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Public read redirects" ON public.redirects;
CREATE POLICY "Public read redirects" ON public.redirects FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Allow all access to service role" ON public.videos;
CREATE POLICY "Allow all access to service role" ON public.videos FOR ALL TO public USING (true);

DROP POLICY IF EXISTS "Allow public read access" ON public.videos;
CREATE POLICY "Allow public read access" ON public.videos FOR SELECT TO public USING (true);

-- 3. Disable RLS on the 26 tables where it was originally disabled
ALTER TABLE public.activity_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.download_access DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.floor_plans DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_settings DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_attempts DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_sections DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_rules DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_collections DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_media DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.products DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.redirects DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.url_migrations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos DISABLE ROW LEVEL SECURITY;

-- 4. Restore original table grants
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
