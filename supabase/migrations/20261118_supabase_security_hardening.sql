-- ==============================================================================
-- SUPABASE SECURITY HARDENING MIGRATION
-- Project: BombShelters.com (Next.js 14)
-- Date: 2026-11-18
-- Objectives:
--   1. Fix "rls_disabled_in_public" by enabling RLS on all public tables.
--   2. Fix "sensitive_columns_exposed" by blocking public API access to sensitive tables.
--   3. Restrict catalog modifications to authorized service_role / administrators.
--   4. Allow public read-only access only to published products and site content.
-- ==============================================================================

-- ==============================================================================
-- PART 1: DROP OLD / OVERLY PERMISSIVE POLICIES
-- ==============================================================================
DROP POLICY IF EXISTS "Public read blog posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Public read collections" ON public.collections;
DROP POLICY IF EXISTS "Public read faqs" ON public.faqs;
DROP POLICY IF EXISTS "Public read floor plans" ON public.floor_plans;
DROP POLICY IF EXISTS "Public read pages" ON public.pages;
DROP POLICY IF EXISTS "Public read product collections" ON public.product_collections;
DROP POLICY IF EXISTS "Public read product media" ON public.product_media;
DROP POLICY IF EXISTS "Public read product variants" ON public.product_variants;
DROP POLICY IF EXISTS "Public read active products" ON public.products;
DROP POLICY IF EXISTS "Public read redirects" ON public.redirects;
DROP POLICY IF EXISTS "Allow all access to service role" ON public.videos;
DROP POLICY IF EXISTS "Allow public read access" ON public.videos;

-- ==============================================================================
-- PART 2: ENABLE ROW LEVEL SECURITY ON ALL 27 PUBLIC TABLES
-- ==============================================================================
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.download_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.floor_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redirects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.url_migrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;

-- ==============================================================================
-- PART 3: REVOKE DIRECT WRITE PRIVILEGES ON PUBLIC TABLES FROM ANON & AUTHENTICATED
-- ==============================================================================
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE 
  public.blog_posts,
  public.collections,
  public.faqs,
  public.floor_plans,
  public.global_settings,
  public.page_sections,
  public.pages,
  public.pricing_rules,
  public.product_collections,
  public.product_media,
  public.product_variants,
  public.products,
  public.redirects,
  public.reviews,
  public.videos
FROM anon, authenticated;

GRANT SELECT ON TABLE 
  public.blog_posts,
  public.collections,
  public.faqs,
  public.floor_plans,
  public.global_settings,
  public.page_sections,
  public.pages,
  public.pricing_rules,
  public.product_collections,
  public.product_media,
  public.product_variants,
  public.products,
  public.redirects,
  public.reviews,
  public.videos
TO anon, authenticated;

-- ==============================================================================
-- PART 4: REVOKE ALL PRIVILEGES ON SENSITIVE TABLES FROM ANON & AUTHENTICATED
-- ==============================================================================
REVOKE ALL ON TABLE 
  public.activity_logs,
  public.admin_users,
  public.customer_sessions,
  public.customers,
  public.download_access,
  public.leads,
  public.login_attempts,
  public.order_items,
  public.orders,
  public.quotations,
  public.sessions,
  public.url_migrations
FROM anon, authenticated;

-- ==============================================================================
-- PART 5: ENSURE SERVICE_ROLE HAS FULL ACCESS ON ALL TABLES & SEQUENCES
-- ==============================================================================
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- ==============================================================================
-- PART 6: CREATE GRANULAR PUBLIC READ POLICIES FOR CATALOG & CMS DATA
-- ==============================================================================

-- 1. Products: only active catalog products are publicly readable
CREATE POLICY "Public read active products" 
  ON public.products 
  FOR SELECT 
  TO anon, authenticated 
  USING (status = 'active');

-- 2. Product Variants: only variants of active products are publicly readable
CREATE POLICY "Public read active product variants" 
  ON public.product_variants 
  FOR SELECT 
  TO anon, authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.products p 
      WHERE p.id = product_variants.product_id AND p.status = 'active'
    )
  );

-- 3. Product Media: only media of active products is publicly readable
CREATE POLICY "Public read active product media" 
  ON public.product_media 
  FOR SELECT 
  TO anon, authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.products p 
      WHERE p.id = product_media.product_id AND p.status = 'active'
    )
  );

-- 4. Collections: only published collections are publicly readable
CREATE POLICY "Public read published collections" 
  ON public.collections 
  FOR SELECT 
  TO anon, authenticated 
  USING (published = true);

-- 5. Product Collections: junction table visible for active products
CREATE POLICY "Public read product collections" 
  ON public.product_collections 
  FOR SELECT 
  TO anon, authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.products p 
      WHERE p.id = product_collections.product_id AND p.status = 'active'
    )
  );

-- 6. Floor Plans: only published plans are publicly readable
CREATE POLICY "Public read published floor plans" 
  ON public.floor_plans 
  FOR SELECT 
  TO anon, authenticated 
  USING (status = 'PUBLISHED');

-- 7. Pricing Rules: only active pricing rules are publicly readable
CREATE POLICY "Public read active pricing rules" 
  ON public.pricing_rules 
  FOR SELECT 
  TO anon, authenticated 
  USING (is_active = true);

-- 8. Global Settings: public branding, menus, and contact info
CREATE POLICY "Public read global settings" 
  ON public.global_settings 
  FOR SELECT 
  TO anon, authenticated 
  USING (true);

-- 9. CMS Pages: only published pages are publicly readable
CREATE POLICY "Public read published pages" 
  ON public.pages 
  FOR SELECT 
  TO anon, authenticated 
  USING (published = true AND status = 'PUBLISHED');

-- 10. Page Sections: only visible sections are publicly readable
CREATE POLICY "Public read visible page sections" 
  ON public.page_sections 
  FOR SELECT 
  TO anon, authenticated 
  USING (is_visible = true);

-- 11. Blog Posts: only published blog posts are publicly readable
CREATE POLICY "Public read published blog posts" 
  ON public.blog_posts 
  FOR SELECT 
  TO anon, authenticated 
  USING (status = 'PUBLISHED');

-- 12. FAQs: only published/active FAQs are publicly readable
CREATE POLICY "Public read active faqs" 
  ON public.faqs 
  FOR SELECT 
  TO anon, authenticated 
  USING (status = 'PUBLISHED' OR status = 'ACTIVE' OR status IS NULL);

-- 13. Reviews: only approved reviews are publicly readable
CREATE POLICY "Public read approved reviews" 
  ON public.reviews 
  FOR SELECT 
  TO anon, authenticated 
  USING (status = 'APPROVED' OR status = 'PUBLISHED' OR status IS NULL);

-- 14. Videos: only published videos are publicly readable
CREATE POLICY "Public read published videos" 
  ON public.videos 
  FOR SELECT 
  TO anon, authenticated 
  USING (is_published = true);

-- 15. Redirects: publicly readable for Next.js middleware routing
CREATE POLICY "Public read redirects" 
  ON public.redirects 
  FOR SELECT 
  TO anon, authenticated 
  USING (true);
