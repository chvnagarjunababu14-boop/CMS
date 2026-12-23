import { insforge } from './insforge';
import { DbProduct } from '../types/database';
import { Product } from '../types/product';

export function toProduct(db: DbProduct): Product {
  return {
    id: db.id,
    slug: db.slug,
    name: db.name,
    category: db.category,
    packSize: db.pack_size,
    image: db.image_url,
    imageKey: db.image_key || undefined,
    description: db.description || undefined,
    isPublished: db.is_published,
  };
}

export const productsRepository = {
  /**
   * Fetch all published products for public display (Catalogue & Home)
   */
  async getPublishedProducts(): Promise<{ data: Product[] | null; error: string | null }> {
    try {
      const { data, error } = await insforge.database
        .from('products')
        .select('*')
        .eq('is_published', true)
        .order('name', { ascending: true });

      if (error) {
        return { data: null, error: error.message };
      }

      const mapped = ((data as DbProduct[]) || []).map(toProduct);
      return { data: mapped, error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to fetch products',
      };
    }
  },

  /**
   * Fetch a single product by slug
   */
  async getProductBySlug(slug: string): Promise<{ data: Product | null; error: string | null }> {
    try {
      const { data, error } = await insforge.database
        .from('products')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error) {
        return { data: null, error: error.message };
      }

      if (!data) {
        return { data: null, error: null };
      }

      return { data: toProduct(data as DbProduct), error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to fetch product details',
      };
    }
  },

  /**
   * Admin: Fetch all products (published and drafts)
   */
  async getAllProductsAdmin(): Promise<{ data: DbProduct[] | null; error: string | null }> {
    try {
      const { data, error } = await insforge.database
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        return { data: null, error: error.message };
      }

      return { data: (data as DbProduct[]) || [], error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to fetch products',
      };
    }
  },

  /**
   * Admin: Create a product
   */
  async createProduct(
    product: Omit<DbProduct, 'id' | 'created_at' | 'updated_at'>
  ): Promise<{ data: DbProduct | null; error: string | null }> {
    try {
      const { data, error } = await insforge.database
        .from('products')
        .insert([product])
        .select()
        .single();

      if (error) {
        return { data: null, error: error.message };
      }

      return { data: data as DbProduct, error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to create product',
      };
    }
  },

  /**
   * Admin: Update an existing product
   */
  async updateProduct(
    id: string,
    updates: Partial<Omit<DbProduct, 'id' | 'created_at'>>
  ): Promise<{ data: DbProduct | null; error: string | null }> {
    try {
      const { data, error } = await insforge.database
        .from('products')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return { data: null, error: error.message };
      }

      return { data: data as DbProduct, error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to update product',
      };
    }
  },

  /**
   * Admin: Delete a product
   */
  async deleteProduct(id: string): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await insforge.database.from('products').delete().eq('id', id);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to delete product',
      };
    }
  },

  /**
   * Upload an image to the InsForge products bucket
   */
  async uploadImage(file: File): Promise<{ url: string | null; key: string | null; error: string | null }> {
    try {
      const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const key = `${Date.now()}-${sanitizedName}`;

      const { data, error } = await insforge.storage.from('products').upload(key, file);

      if (error) {
        return { url: null, key: null, error: error.message };
      }

      // Get public URL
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
        error: err instanceof Error ? err.message : 'Failed to upload image',
      };
    }
  },
};
