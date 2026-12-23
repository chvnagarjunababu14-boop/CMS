import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { productsRepository } from '../../lib/productsRepository';
import { enquiriesRepository } from '../../lib/enquiriesRepository';
import { DbProduct } from '../../types/database';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Mail,
} from 'lucide-react';

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [enquiryCounts, setEnquiryCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Deletion modal state
  const [deletingProduct, setDeletingProduct] = useState<DbProduct | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    try {
      const productsRes = await productsRepository.getAllProductsAdmin();

      if (productsRes.error) {
        setLoadError(productsRes.error);
      } else {
        setProducts(productsRes.data || []);
      }
      setLoading(false);

      // Asynchronously fetch enquiry counts without blocking product rendering
      enquiriesRepository.getEnquiriesAdmin().then((enquiriesRes) => {
        if (enquiriesRes && enquiriesRes.data) {
          const counts: Record<string, number> = {};
          enquiriesRes.data.forEach((e) => {
            if (e.product_id) {
              counts[e.product_id] = (counts[e.product_id] || 0) + 1;
            }
          });
          setEnquiryCounts(counts);
        }
      }).catch(() => {
        // Fallback gracefully
      });
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Failed to fetch catalogue data');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleTogglePublish = async (product: DbProduct) => {
    setMutationError(null);
    const updatedStatus = !product.is_published;
    const { error: updateError } = await productsRepository.updateProduct(product.id, {
      is_published: updatedStatus,
    });

    if (updateError) {
      setMutationError(`Failed to update publication status: ${updateError}`);
    } else {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, is_published: updatedStatus } : p))
      );
    }
  };

  const confirmDelete = async () => {
    if (!deletingProduct) return;
    setMutationError(null);
    setIsDeleting(true);
    const { success, error: deleteError } = await productsRepository.deleteProduct(
      deletingProduct.id
    );
    setIsDeleting(false);

    if (!success) {
      setMutationError(`Delete failed: ${deleteError}`);
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      setDeletingProduct(null);
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
      const matchesSearch =
        !searchTerm.trim() ||
        p.name.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
        p.slug.toLowerCase().includes(searchTerm.toLowerCase().trim());
      return matchesCategory && matchesSearch;
    });
  }, [products, categoryFilter, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-cream-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-forest-100 text-forest-900 text-xs font-semibold tracking-wider uppercase mb-1">
            <Package className="w-3.5 h-3.5" />
            <span>Catalogue CMS</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-forest-950">
            Product Management
          </h1>
          <p className="text-xs text-forest-800/80">
            Manage botanical product records, publication visibility, and linked customer enquiries.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadProducts}
            className="p-2.5 rounded-full border border-cream-300 text-forest-800 hover:bg-cream-100 transition-colors"
            title="Refresh product list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-forest-900 text-cream-100 text-xs font-semibold uppercase tracking-wider hover:bg-forest-800 transition-colors shadow-subtle"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {mutationError && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{mutationError}</span>
          </div>
          <button
            type="button"
            onClick={() => setMutationError(null)}
            className="text-red-700 font-semibold hover:text-red-900 ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white border border-cream-200 rounded-2xl p-4 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {['All', 'Fruit Powder', 'Vegetable Powder'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-forest-900 text-cream-100'
                  : 'bg-cream-50 text-forest-900 border border-cream-200 hover:bg-cream-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-forest-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-full border border-cream-300 bg-cream-50/50 text-forest-950 focus:outline-none focus:border-forest-600 focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* Products Table or Loading / Error state */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-cream-200 p-12 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-forest-700 mx-auto mb-3" />
          <p className="text-sm text-forest-800">Loading products from InsForge database...</p>
        </div>
      ) : loadError ? (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center text-red-800 space-y-3">
          <p className="font-semibold text-sm">Failed to load products: {loadError}</p>
          <button
            onClick={loadProducts}
            className="px-4 py-2 rounded-full bg-red-700 text-white text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-cream-200 p-12 text-center space-y-4">
          <Package className="w-12 h-12 text-forest-300 mx-auto" />
          <p className="font-serif text-lg text-forest-950">No products found</p>
          <p className="text-xs text-forest-800/80 max-w-sm mx-auto">
            No products match the selected criteria. Try adjusting your search or add a new botanical product.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-cream-200 rounded-3xl overflow-hidden shadow-subtle">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[680px]">
              <thead className="bg-cream-100/70 border-b border-cream-200 text-xs font-semibold text-forest-900 uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-6">Product</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Pack Size</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Linked Enquiries</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {filteredProducts.map((p) => {
                  const isFruit = p.category === 'Fruit Powder';
                  const count = enquiryCounts[p.id] || 0;

                  return (
                    <tr key={p.id} className="hover:bg-cream-50/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-cream-50 border border-cream-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                            <img
                              src={p.image_url}
                              alt={p.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div>
                            <span className="font-serif font-bold text-forest-950 block">
                              {p.name}
                            </span>
                            <span className="text-xs font-mono text-forest-700/70">
                              /products/{p.slug}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase ${
                            isFruit
                              ? 'bg-amber-100 text-amber-900 border border-amber-200'
                              : 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                          }`}
                        >
                          {p.category}
                        </span>
                      </td>

                      <td className="py-4 px-6 font-mono font-medium text-forest-900 text-xs">
                        {p.pack_size}
                      </td>

                      <td className="py-4 px-6">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(p)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                            p.is_published
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                              : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                          }`}
                          title={p.is_published ? 'Click to unpublish' : 'Click to publish'}
                        >
                          {p.is_published ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Published</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Draft</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-4 px-6">
                        <Link
                          to={`/admin/enquiries?productId=${p.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-cream-100 hover:bg-cream-200 text-forest-900 border border-cream-200 transition-colors"
                          title={`View enquiries for ${p.name}`}
                        >
                          <Mail className="w-3.5 h-3.5 text-forest-700" />
                          <span className="font-bold">{count}</span>
                          <span className="text-[11px] text-forest-700">enquir{count === 1 ? 'y' : 'ies'}</span>
                        </Link>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/admin/enquiries?productId=${p.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-forest-800 hover:bg-cream-100 hover:text-forest-950 border border-cream-200 transition-colors"
                            title="View enquiries"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>View enquiries</span>
                          </Link>
                          <Link
                            to={`/admin/products/${p.id}/edit`}
                            className="p-2 rounded-lg text-forest-800 hover:bg-cream-100 hover:text-forest-950 transition-colors"
                            title="Edit product"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeletingProduct(p)}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-800 transition-colors"
                            title="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Deletion Confirmation Modal */}
      {deletingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-xs"
        >
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-modal border border-cream-200 space-y-6">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-forest-950">
                Confirm Product Deletion
              </h2>
              <p className="text-xs text-forest-800/80 leading-relaxed">
                Are you sure you want to delete <strong className="text-forest-950">{deletingProduct.name}</strong>?
                This action removes the catalogue entry from the database. Linked customer enquiries will remain safely preserved as unassigned enquiries.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-full border border-cream-300 text-forest-800 text-xs font-semibold hover:bg-cream-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors shadow-subtle disabled:opacity-60"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Product</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
