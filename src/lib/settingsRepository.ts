import { insforge } from './insforge';
import { DbSiteSettings, ProductsPerRow, CatalogueOrder, StoreStatus, ContactMethod } from '../types/database';

export const DEFAULT_SITE_SETTINGS: DbSiteSettings = {
  id: 'general',
  // General & Brand
  brand_name: 'Fieldbitez',
  tagline: 'Pure Botanical Powders & Organic Concentrates',
  brand_description: 'Fieldbitez produces single-origin, spray-dried and freeze-dried pure fruit and vegetable powders for functional nutrition and culinary craftsmanship.',
  contact_email: 'info@fieldbitez.com',
  contact_phone: '+1 (800) 555-0199',
  contact_whatsapp: '+1 (800) 555-0199',
  contact_address: 'Botanical Harvest Facilities',
  business_hours: 'Monday - Friday, 9:00 AM - 6:00 PM EST',

  // Appearance
  logo_url: '',
  favicon_url: '',
  hero_heading: 'Colour from the field.',
  hero_subheading: 'Explore our range of fruit and vegetable powders.',
  hero_primary_cta_label: 'Explore Products',
  hero_secondary_cta_label: 'Enquire to Order',
  announcement_banner_text: 'Free international sample shipping for verified commercial culinary partners.',
  announcement_banner_enabled: true,
  footer_description: 'Fieldbitez crafts sustainably harvested, nutrient-rich fruit and vegetable powders for culinary artisans, wholesale buyers, and mindful consumers worldwide.',

  // Product Display
  standard_pack_size: '100 g',
  featured_product_id: null,
  products_per_row: 3,
  show_category_filters: true,
  catalogue_order: 'name_asc',

  // Enquiries & Ordering
  enquiries_enabled: true,
  enquiry_confirmation_message: 'Thank you for reaching out. Your enquiry has been received and our team will contact you within one business day.',
  default_enquiry_message: 'Hello Fieldbitez team, I would like to inquire about specifications and bulk ordering.',
  contact_methods: ['email', 'phone', 'whatsapp'],

  // SEO & Social
  seo_title: 'Fieldbitez — Premium Pure Fruit & Vegetable Powders',
  seo_meta_description: 'Discover Fieldbitez 100% natural fruit and vegetable powders. Sustainably sourced, gently dehydrated, and vacuum-sealed for peak botanical potency.',
  social_share_image_url: '',
  social_title: 'Fieldbitez — Botanical Superfood Powders',
  social_description: 'Clean, vibrant fruit and vegetable powders for wholesale food service, clean-label manufacturing, and healthy living.',

  // Store Status & System
  store_status: 'open',
  maintenance_notice: 'Fieldbitez is currently undergoing scheduled system updates. Sample ordering will resume shortly.',
};

export function mergeWithDefaults(data?: Partial<DbSiteSettings> | null): DbSiteSettings {
  if (!data) return { ...DEFAULT_SITE_SETTINGS };

  return {
    id: data.id || DEFAULT_SITE_SETTINGS.id,
    brand_name: data.brand_name || DEFAULT_SITE_SETTINGS.brand_name,
    tagline: data.tagline ?? DEFAULT_SITE_SETTINGS.tagline,
    brand_description: data.brand_description ?? DEFAULT_SITE_SETTINGS.brand_description,
    contact_email: data.contact_email || DEFAULT_SITE_SETTINGS.contact_email,
    contact_phone: data.contact_phone ?? DEFAULT_SITE_SETTINGS.contact_phone,
    contact_whatsapp: data.contact_whatsapp ?? DEFAULT_SITE_SETTINGS.contact_whatsapp,
    contact_address: data.contact_address || DEFAULT_SITE_SETTINGS.contact_address,
    business_hours: data.business_hours ?? DEFAULT_SITE_SETTINGS.business_hours,

    logo_url: data.logo_url ?? DEFAULT_SITE_SETTINGS.logo_url,
    favicon_url: data.favicon_url ?? DEFAULT_SITE_SETTINGS.favicon_url,
    hero_heading: data.hero_heading ?? DEFAULT_SITE_SETTINGS.hero_heading,
    hero_subheading: data.hero_subheading ?? DEFAULT_SITE_SETTINGS.hero_subheading,
    hero_primary_cta_label: data.hero_primary_cta_label ?? DEFAULT_SITE_SETTINGS.hero_primary_cta_label,
    hero_secondary_cta_label: data.hero_secondary_cta_label ?? DEFAULT_SITE_SETTINGS.hero_secondary_cta_label,
    announcement_banner_text: data.announcement_banner_text ?? DEFAULT_SITE_SETTINGS.announcement_banner_text,
    announcement_banner_enabled: data.announcement_banner_enabled ?? DEFAULT_SITE_SETTINGS.announcement_banner_enabled,
    footer_description: data.footer_description ?? DEFAULT_SITE_SETTINGS.footer_description,

    standard_pack_size: data.standard_pack_size || DEFAULT_SITE_SETTINGS.standard_pack_size,
    featured_product_id: data.featured_product_id ?? DEFAULT_SITE_SETTINGS.featured_product_id,
    products_per_row: (data.products_per_row as ProductsPerRow) || DEFAULT_SITE_SETTINGS.products_per_row,
    show_category_filters: data.show_category_filters ?? DEFAULT_SITE_SETTINGS.show_category_filters,
    catalogue_order: (data.catalogue_order as CatalogueOrder) || DEFAULT_SITE_SETTINGS.catalogue_order,

    enquiries_enabled: data.enquiries_enabled ?? DEFAULT_SITE_SETTINGS.enquiries_enabled,
    enquiry_confirmation_message: data.enquiry_confirmation_message ?? DEFAULT_SITE_SETTINGS.enquiry_confirmation_message,
    default_enquiry_message: data.default_enquiry_message ?? DEFAULT_SITE_SETTINGS.default_enquiry_message,
    contact_methods: (data.contact_methods as ContactMethod[]) ?? DEFAULT_SITE_SETTINGS.contact_methods,

    seo_title: data.seo_title ?? DEFAULT_SITE_SETTINGS.seo_title,
    seo_meta_description: data.seo_meta_description ?? DEFAULT_SITE_SETTINGS.seo_meta_description,
    social_share_image_url: data.social_share_image_url ?? DEFAULT_SITE_SETTINGS.social_share_image_url,
    social_title: data.social_title ?? DEFAULT_SITE_SETTINGS.social_title,
    social_description: data.social_description ?? DEFAULT_SITE_SETTINGS.social_description,

    store_status: (data.store_status as StoreStatus) || DEFAULT_SITE_SETTINGS.store_status,
    maintenance_notice: data.maintenance_notice ?? DEFAULT_SITE_SETTINGS.maintenance_notice,

    updated_at: data.updated_at,
  };
}

export function validateSettings(settings: Partial<DbSiteSettings>): { isValid: boolean; error?: string } {
  if (
    (settings.brand_name !== undefined && !settings.brand_name.trim()) ||
    (settings.contact_email !== undefined && !settings.contact_email.trim())
  ) {
    return { isValid: false, error: 'Brand name and contact email are required.' };
  }
  if (settings.contact_email !== undefined) {
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(settings.contact_email.trim())) {
      return { isValid: false, error: 'A valid contact email address is required.' };
    }
  }
  if (settings.products_per_row !== undefined && settings.products_per_row !== null) {
    if (![2, 3, 4].includes(settings.products_per_row)) {
      return { isValid: false, error: 'Products per row must be 2, 3, or 4.' };
    }
  }
  if (settings.catalogue_order !== undefined && settings.catalogue_order !== null) {
    if (!['name_asc', 'name_desc', 'created_desc', 'category'].includes(settings.catalogue_order)) {
      return { isValid: false, error: 'Invalid catalogue display order.' };
    }
  }
  if (settings.store_status !== undefined && settings.store_status !== null) {
    if (!['open', 'closed', 'maintenance'].includes(settings.store_status)) {
      return { isValid: false, error: 'Invalid store status.' };
    }
  }
  if (settings.seo_title && settings.seo_title.length > 120) {
    return { isValid: false, error: 'SEO title should be under 120 characters.' };
  }
  if (settings.seo_meta_description && settings.seo_meta_description.length > 320) {
    return { isValid: false, error: 'Meta description should be under 320 characters.' };
  }
  return { isValid: true };
}

export const settingsRepository = {
  /**
   * Public / Admin: Get current site settings, merged with safe defaults
   */
  async getSettings(): Promise<{ data: DbSiteSettings; error: string | null }> {
    try {
      const { data, error } = await insforge.database
        .from('site_settings')
        .select('*')
        .eq('id', 'general')
        .single();

      if (error) {
        // Fall back gracefully to default settings if network/table error
        return { data: DEFAULT_SITE_SETTINGS, error: error.message };
      }

      return { data: mergeWithDefaults(data as Partial<DbSiteSettings>), error: null };
    } catch (err: unknown) {
      return {
        data: DEFAULT_SITE_SETTINGS,
        error: err instanceof Error ? err.message : 'Failed to fetch settings',
      };
    }
  },

  /**
   * Admin: Update site settings
   */
  async updateSettings(
    updates: Partial<Omit<DbSiteSettings, 'id' | 'updated_at'>>
  ): Promise<{ data: DbSiteSettings | null; error: string | null }> {
    const validation = validateSettings(updates);
    if (!validation.isValid) {
      return { data: null, error: validation.error || 'Validation failed' };
    }

    try {
      const { data, error } = await insforge.database
        .from('site_settings')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', 'general')
        .select()
        .single();

      if (error) {
        return { data: null, error: error.message };
      }

      return { data: mergeWithDefaults(data as Partial<DbSiteSettings>), error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to update settings',
      };
    }
  },

  /**
   * Admin: Upload a brand asset (logo, favicon, social share image)
   */
  async uploadAsset(file: File): Promise<{ url: string | null; key: string | null; error: string | null }> {
    try {
      const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const key = `brand-${Date.now()}-${sanitizedName}`;

      const { data, error } = await insforge.storage.from('products').upload(key, file);

      if (error) {
        return { url: null, key: null, error: error.message };
      }

      const { data: urlData } = insforge.storage.from('products').getPublicUrl(data?.key || key);

      return {
        url: urlData?.publicUrl || null,
        key: data?.key || key,
        error: null,
      };
    } catch (err: unknown) {
      return {
        url: null,
        key: null,
        error: err instanceof Error ? err.message : 'Failed to upload asset',
      };
    }
  },
};
