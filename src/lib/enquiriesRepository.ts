import { insforge } from './insforge';
import { DbEnquiry, EnquiryStatus, DbProduct } from '../types/database';

export interface EnquiryInput {
  fullName: string;
  email: string;
  productId?: string | null;
  productInterest?: string;
  enquiryType: string;
  message: string;
}

export interface EnquiryFilters {
  status?: string;
  productId?: string;
  sortOrder?: 'desc' | 'asc';
  search?: string;
}

export interface EnquiryStats {
  totalEnquiries: number;
  newEnquiries: number;
  reviewedEnquiries: number;
  contactedEnquiries: number;
  closedEnquiries: number;
  archivedEnquiries: number;
  generalEnquiriesCount: number;
  productEnquiriesCount: number;
  enquiryCountsByProduct: Record<string, number>;
  mostEnquiredProduct: {
    productId: string;
    productName: string;
    count: number;
  } | null;
}

let lastSubmissionTime = 0;

// UUID validation regex (RFC 4122)
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const enquiriesRepository = {
  /**
   * Reset throttle timestamp (useful for testing)
   */
  _resetThrottle() {
    lastSubmissionTime = 0;
  },

  /**
   * Submit an enquiry from the public contact page
   */
  async submitEnquiry(
    input: EnquiryInput
  ): Promise<{ data: DbEnquiry | null; error: string | null }> {
    // 1. Client-side rate-limiting / anti-spam throttle (min 4 seconds between submissions)
    const now = Date.now();
    if (now - lastSubmissionTime < 4000) {
      return {
        data: null,
        error: 'Please wait a moment before submitting another enquiry.',
      };
    }

    // 2. Input validation
    if (!input.fullName || !input.fullName.trim()) {
      return { data: null, error: 'Full name is required.' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!input.email || !emailRegex.test(input.email.trim())) {
      return { data: null, error: 'A valid email address is required.' };
    }

    if (!input.message || input.message.trim().length < 10) {
      return { data: null, error: 'Message must be at least 10 characters long.' };
    }

    // 3. Product ID validation if provided
    let cleanProductId: string | null = null;
    if (input.productId && input.productId.trim()) {
      const trimmedId = input.productId.trim();
      if (!UUID_REGEX.test(trimmedId)) {
        return { data: null, error: 'Invalid product reference provided.' };
      }
      cleanProductId = trimmedId;
    }

    try {
      const { data, error } = await insforge.database
        .from('enquiries')
        .insert([
          {
            full_name: input.fullName.trim(),
            email: input.email.trim().toLowerCase(),
            product_id: cleanProductId,
            product_interest: input.productInterest || null,
            enquiry_type: input.enquiryType || 'Sample Request',
            message: input.message.trim(),
            status: 'new',
          },
        ])
        .select()
        .single();

      if (error) {
        return { data: null, error: error.message };
      }

      lastSubmissionTime = now;
      return { data: data as DbEnquiry, error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to submit enquiry',
      };
    }
  },

  /**
   * Admin: List all enquiries with optional filters, product association, and sorting
   */
  async getEnquiriesAdmin(
    filters?: string | EnquiryFilters
  ): Promise<{ data: DbEnquiry[] | null; error: string | null }> {
    try {
      const filterObj: EnquiryFilters =
        typeof filters === 'string'
          ? { status: filters }
          : filters || {};

      const ascending = filterObj.sortOrder === 'asc';

      // Attempt to load enquiries with joined products
      let query = insforge.database
        .from('enquiries')
        .select('*, product:products(*)')
        .order('created_at', { ascending });

      if (filterObj.status && filterObj.status !== 'All') {
        query = query.eq('status', filterObj.status.toLowerCase());
      }

      if (filterObj.productId) {
        if (filterObj.productId === 'general') {
          query = query.is('product_id', null);
        } else {
          query = query.eq('product_id', filterObj.productId);
        }
      }

      const { data, error } = await query;

      if (error) {
        // Fallback: If joined query encounters an error (e.g. relation name),
        // query enquiries and join products in memory
        const fallbackRes = await insforge.database
          .from('enquiries')
          .select('*')
          .order('created_at', { ascending });

        if (fallbackRes.error) {
          return { data: null, error: fallbackRes.error.message };
        }

        const rawEnquiries = (fallbackRes.data as DbEnquiry[]) || [];
        const productsRes = await insforge.database.from('products').select('*');
        const productsMap = new Map<string, DbProduct>();
        if (productsRes.data) {
          (productsRes.data as DbProduct[]).forEach((p) => productsMap.set(p.id, p));
        }

        let result = rawEnquiries.map((e) => ({
          ...e,
          product: e.product_id ? productsMap.get(e.product_id) || null : null,
        }));

        if (filterObj.status && filterObj.status !== 'All') {
          result = result.filter((e) => e.status.toLowerCase() === filterObj.status?.toLowerCase());
        }
        if (filterObj.productId) {
          if (filterObj.productId === 'general') {
            result = result.filter((e) => !e.product_id);
          } else {
            result = result.filter((e) => e.product_id === filterObj.productId);
          }
        }

        return { data: result, error: null };
      }

      // Normalise joined product structure if nested as array or object
      interface JoinedRow extends Omit<DbEnquiry, 'product'> {
        product?: DbProduct | DbProduct[] | null;
      }
      const mapped = ((data as unknown as JoinedRow[]) || []).map((row) => {
        const prod = Array.isArray(row.product) ? row.product[0] : row.product;
        return {
          ...row,
          product: prod || null,
        } as DbEnquiry;
      });

      return { data: mapped, error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to load enquiries',
      };
    }
  },

  /**
   * Admin: Update status of an enquiry ('new' | 'reviewed' | 'contacted' | 'closed' | 'archived')
   */
  async updateStatus(
    id: string,
    status: EnquiryStatus
  ): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await insforge.database
        .from('enquiries')
        .update({ status })
        .eq('id', id);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to update enquiry status',
      };
    }
  },

  /**
   * Admin: Delete an enquiry
   */
  async deleteEnquiry(id: string): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await insforge.database.from('enquiries').delete().eq('id', id);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to delete enquiry',
      };
    }
  },

  /**
   * Compute factual dashboard stats from actual database enquiries and products
   */
  calculateStats(enquiries: DbEnquiry[], products: DbProduct[]): EnquiryStats {
    const totalEnquiries = enquiries.length;
    let newEnquiries = 0;
    let reviewedEnquiries = 0;
    let contactedEnquiries = 0;
    let closedEnquiries = 0;
    let archivedEnquiries = 0;
    let generalEnquiriesCount = 0;
    let productEnquiriesCount = 0;

    const enquiryCountsByProduct: Record<string, number> = {};
    const productNameMap: Record<string, string> = {};

    products.forEach((p) => {
      enquiryCountsByProduct[p.id] = 0;
      productNameMap[p.id] = p.name;
    });

    enquiries.forEach((e) => {
      switch (e.status) {
        case 'new':
          newEnquiries += 1;
          break;
        case 'reviewed':
          reviewedEnquiries += 1;
          break;
        case 'contacted':
          contactedEnquiries += 1;
          break;
        case 'closed':
          closedEnquiries += 1;
          break;
        case 'archived':
          archivedEnquiries += 1;
          break;
      }

      if (e.product_id) {
        productEnquiriesCount += 1;
        enquiryCountsByProduct[e.product_id] = (enquiryCountsByProduct[e.product_id] || 0) + 1;
      } else {
        generalEnquiriesCount += 1;
      }
    });

    // Determine most-enquired-about product from actual product-linked enquiries
    let mostEnquiredProduct: EnquiryStats['mostEnquiredProduct'] = null;
    let maxCount = 0;

    Object.entries(enquiryCountsByProduct).forEach(([pId, count]) => {
      if (count > maxCount) {
        maxCount = count;
        mostEnquiredProduct = {
          productId: pId,
          productName: productNameMap[pId] || 'Associated Product',
          count,
        };
      }
    });

    return {
      totalEnquiries,
      newEnquiries,
      reviewedEnquiries,
      contactedEnquiries,
      closedEnquiries,
      archivedEnquiries,
      generalEnquiriesCount,
      productEnquiriesCount,
      enquiryCountsByProduct,
      mostEnquiredProduct,
    };
  },
};
