-- ==============================================================================
-- Fieldbitez CMS Database Schema & Row-Level Security
-- Phase 3: InsForge Backend
-- ==============================================================================

-- 1. PROFILES TABLE (Role-Based Authorization)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  email text,
  full_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Security Definer function to check if the current user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Profiles Policies
DROP POLICY IF EXISTS "Users can view own profile or admin can view all" ON public.profiles;
CREATE POLICY "Users can view own profile or admin can view all"
ON public.profiles
FOR SELECT
TO authenticated
USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid() AND (role = 'user' OR public.is_admin()));

-- Automatically create profile row when a new user signs up
-- End Profiles Policies


-- 2. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  category text NOT NULL CHECK (category IN ('Fruit Powder', 'Vegetable Powder')),
  pack_size text NOT NULL DEFAULT '100 g',
  image_url text NOT NULL,
  image_key text,
  description text,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Product Policies
DROP POLICY IF EXISTS "Public can view published products" ON public.products;
CREATE POLICY "Public can view published products"
ON public.products
FOR SELECT
TO public
USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
CREATE POLICY "Admins can insert products"
ON public.products
FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update products" ON public.products;
CREATE POLICY "Admins can update products"
ON public.products
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
CREATE POLICY "Admins can delete products"
ON public.products
FOR DELETE
TO authenticated
USING (public.is_admin());


-- 3. ENQUIRIES TABLE
CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) > 0),
  email text NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  product_interest text,
  enquiry_type text NOT NULL DEFAULT 'Sample Request',
  message text NOT NULL CHECK (char_length(trim(message)) >= 10),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'contacted', 'closed', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_product_id ON public.enquiries(product_id);

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- Enquiry Policies
DROP POLICY IF EXISTS "Anyone can submit an enquiry" ON public.enquiries;
DROP POLICY IF EXISTS "enquiries_insert_enabled_policy" ON public.enquiries;
CREATE POLICY "enquiries_insert_enabled_policy"
ON public.enquiries
FOR INSERT
TO public
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.site_settings
    WHERE id = 'general' AND (enquiries_enabled IS NULL OR enquiries_enabled = true)
  )
);

DROP POLICY IF EXISTS "Admins can view enquiries" ON public.enquiries;
CREATE POLICY "Admins can view enquiries"
ON public.enquiries
FOR SELECT
TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update enquiries" ON public.enquiries;
CREATE POLICY "Admins can update enquiries"
ON public.enquiries
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete enquiries" ON public.enquiries;
CREATE POLICY "Admins can delete enquiries"
ON public.enquiries
FOR DELETE
TO authenticated
USING (public.is_admin());


-- 4. SITE SETTINGS TABLE (Store Configuration Center)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id text PRIMARY KEY DEFAULT 'general',
  
  -- General & Brand
  brand_name text NOT NULL DEFAULT 'Fieldbitez',
  tagline text DEFAULT 'Pure Botanical Powders & Organic Concentrates',
  brand_description text DEFAULT 'Fieldbitez produces single-origin, spray-dried and freeze-dried pure fruit and vegetable powders for functional nutrition and culinary craftsmanship.',
  contact_email text NOT NULL DEFAULT 'info@fieldbitez.com',
  contact_phone text DEFAULT '+1 (800) 555-0199',
  contact_whatsapp text DEFAULT '+1 (800) 555-0199',
  contact_address text NOT NULL DEFAULT 'Botanical Harvest Facilities',
  business_hours text DEFAULT 'Monday - Friday, 9:00 AM - 6:00 PM EST',
  
  -- Appearance
  logo_url text DEFAULT '',
  favicon_url text DEFAULT '',
  hero_heading text DEFAULT 'Pure Botanical Powders, Crafted by Nature',
  hero_subheading text DEFAULT 'Single-origin fruit and vegetable powders made from 100% real produce. Nutrient-dense, additive-free, and farm-traceable.',
  hero_primary_cta_label text DEFAULT 'Explore Catalogue',
  hero_secondary_cta_label text DEFAULT 'Request Wholesale Samples',
  announcement_banner_text text DEFAULT 'Free international sample shipping for verified commercial culinary partners.',
  announcement_banner_enabled boolean NOT NULL DEFAULT true,
  footer_description text DEFAULT 'Fieldbitez crafts sustainably harvested, nutrient-rich fruit and vegetable powders for culinary artisans, wholesale buyers, and mindful consumers worldwide.',
  
  -- Product Display
  standard_pack_size text NOT NULL DEFAULT '100 g',
  featured_product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  products_per_row integer NOT NULL DEFAULT 3 CHECK (products_per_row IN (2, 3, 4)),
  show_category_filters boolean NOT NULL DEFAULT true,
  catalogue_order text NOT NULL DEFAULT 'name_asc' CHECK (catalogue_order IN ('name_asc', 'name_desc', 'created_desc', 'category')),
  
  -- Enquiries & Ordering
  enquiries_enabled boolean NOT NULL DEFAULT true,
  enquiry_confirmation_message text DEFAULT 'Thank you for reaching out. Your enquiry has been received and our team will contact you within one business day.',
  default_enquiry_message text DEFAULT 'Hello Fieldbitez team, I would like to inquire about specifications and bulk ordering.',
  contact_methods text[] DEFAULT ARRAY['email', 'phone', 'whatsapp']::text[],
  
  -- SEO & Social
  seo_title text DEFAULT 'Fieldbitez — Premium Pure Fruit & Vegetable Powders',
  seo_meta_description text DEFAULT 'Discover Fieldbitez 100% natural fruit and vegetable powders. Sustainably sourced, gently dehydrated, and vacuum-sealed for peak botanical potency.',
  social_share_image_url text DEFAULT '',
  social_title text DEFAULT 'Fieldbitez — Botanical Superfood Powders',
  social_description text DEFAULT 'Clean, vibrant fruit and vegetable powders for wholesale food service, clean-label manufacturing, and healthy living.',
  
  -- Store Status & System
  store_status text NOT NULL DEFAULT 'open' CHECK (store_status IN ('open', 'closed', 'maintenance')),
  maintenance_notice text DEFAULT 'Fieldbitez is currently undergoing scheduled system updates. Sample ordering will resume shortly.',
  
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view site settings" ON public.site_settings;
CREATE POLICY "Public can view site settings"
ON public.site_settings
FOR SELECT
TO public
USING (true);

DROP POLICY IF EXISTS "Admins can update site settings" ON public.site_settings;
CREATE POLICY "Admins can update site settings"
ON public.site_settings
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Seed Default Settings
INSERT INTO public.site_settings (id, brand_name, contact_email, contact_address, standard_pack_size)
VALUES ('general', 'Fieldbitez', 'info@fieldbitez.com', 'Botanical Harvest Facilities', '100 g')
ON CONFLICT (id) DO NOTHING;
