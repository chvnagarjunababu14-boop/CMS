export type ProductCategory = 'Fruit Powder' | 'Vegetable Powder';

export interface DbProduct {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  pack_size: string;
  image_url: string;
  image_key?: string | null;
  description?: string | null;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export type EnquiryStatus = 'new' | 'reviewed' | 'contacted' | 'closed' | 'archived';

export interface DbEnquiry {
  id: string;
  product_id?: string | null;
  full_name: string;
  email: string;
  product_interest?: string | null;
  enquiry_type: string;
  message: string;
  status: EnquiryStatus;
  created_at: string;
  product?: DbProduct | null;
}

export interface DbProfile {
  id: string;
  role: 'admin' | 'user';
  email?: string | null;
  full_name?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type ProductsPerRow = 2 | 3 | 4;
export type CatalogueOrder = 'name_asc' | 'name_desc' | 'created_desc' | 'category';
export type StoreStatus = 'open' | 'closed' | 'maintenance';
export type ContactMethod = 'email' | 'phone' | 'whatsapp';

export interface DbSiteSettings {
  id: string;
  // General & Brand
  brand_name: string;
  tagline?: string | null;
  brand_description?: string | null;
  contact_email: string;
  contact_phone?: string | null;
  contact_whatsapp?: string | null;
  contact_address: string;
  business_hours?: string | null;

  // Appearance
  logo_url?: string | null;
  favicon_url?: string | null;
  hero_heading?: string | null;
  hero_subheading?: string | null;
  hero_primary_cta_label?: string | null;
  hero_secondary_cta_label?: string | null;
  announcement_banner_text?: string | null;
  announcement_banner_enabled?: boolean | null;
  footer_description?: string | null;

  // Product Display
  standard_pack_size: string;
  featured_product_id?: string | null;
  products_per_row?: ProductsPerRow | null;
  show_category_filters?: boolean | null;
  catalogue_order?: CatalogueOrder | null;

  // Enquiries & Ordering
  enquiries_enabled?: boolean | null;
  enquiry_confirmation_message?: string | null;
  default_enquiry_message?: string | null;
  contact_methods?: ContactMethod[] | null;

  // SEO & Social
  seo_title?: string | null;
  seo_meta_description?: string | null;
  social_share_image_url?: string | null;
  social_title?: string | null;
  social_description?: string | null;

  // Store Status & System
  store_status?: StoreStatus | null;
  maintenance_notice?: string | null;

  updated_at?: string;
}
