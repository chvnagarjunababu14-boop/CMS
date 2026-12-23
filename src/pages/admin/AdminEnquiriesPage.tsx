import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { enquiriesRepository } from '../../lib/enquiriesRepository';
import { productsRepository } from '../../lib/productsRepository';
import { DbEnquiry, EnquiryStatus, DbProduct } from '../../types/database';
import {
  Mail,
  RefreshCw,
  Loader2,
  Trash2,
  CheckCircle,
  Archive,
  AlertCircle,
  Info,
  Search,
  Filter,
  ArrowUpDown,
  ExternalLink,
  Sprout,
  Package,
  Calendar,
  X,
  Send,
  CheckSquare,
} from 'lucide-react';

export const AdminEnquiriesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlProductId = searchParams.get('productId') || 'all';
  const urlStatus = searchParams.get('status') || 'All';

  const [enquiries, setEnquiries] = useState<DbEnquiry[]>([]);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Sorting state
  const [statusFilter, setStatusFilter] = useState(urlStatus);
  const [productFilter, setProductFilter] = useState(urlProductId);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // Modal detail view state
  const [activeEnquiry, setActiveEnquiry] = useState<DbEnquiry | null>(null);
  const [deletingEnquiry, setDeletingEnquiry] = useState<DbEnquiry | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sync state with URL params
  useEffect(() => {
    if (urlProductId) setProductFilter(urlProductId);
    if (urlStatus) setStatusFilter(urlStatus);
  }, [urlProductId, urlStatus]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [enquiriesRes, productsRes] = await Promise.all([
        enquiriesRepository.getEnquiriesAdmin({
          status: statusFilter,
          productId: productFilter === 'all' ? undefined : productFilter,
          sortOrder,
        }),
        productsRepository.getAllProductsAdmin(),
      ]);

      if (enquiriesRes.error) {
        setError(`Failed to load enquiries: ${enquiriesRes.error}`);
      } else {
        setEnquiries(enquiriesRes.data || []);
      }

      if (productsRes.data) {
        setProducts(productsRes.data);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to retrieve enquiries');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, productFilter, sortOrder]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusChange = async (id: string, newStatus: EnquiryStatus) => {
    setError(null);
    setIsUpdatingStatus(true);
    const { success, error: statusError } = await enquiriesRepository.updateStatus(
      id,
      newStatus
    );
    setIsUpdatingStatus(false);

    if (!success) {
      setError(`Status update failed: ${statusError}`);
    } else {
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e))
      );
      if (activeEnquiry && activeEnquiry.id === id) {
        setActiveEnquiry((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    }
  };

  const confirmDelete = async () => {
    if (!deletingEnquiry) return;
    setError(null);
    setIsDeleting(true);
    const { success, error: deleteError } = await enquiriesRepository.deleteEnquiry(
      deletingEnquiry.id
    );
    setIsDeleting(false);

    if (!success) {
      setError(`Delete failed: ${deleteError}`);
    } else {
      setEnquiries((prev) => prev.filter((e) => e.id !== deletingEnquiry.id));
      if (activeEnquiry?.id === deletingEnquiry.id) {
        setActiveEnquiry(null);
      }
      setDeletingEnquiry(null);
    }
  };

  const handleProductFilterChange = (val: string) => {
    setProductFilter(val);
    const newParams = new URLSearchParams(searchParams);
    if (val === 'all') {
      newParams.delete('productId');
    } else {
      newParams.set('productId', val);
    }
    setSearchParams(newParams);
  };

  const handleStatusFilterChange = (val: string) => {
    setStatusFilter(val);
    const newParams = new URLSearchParams(searchParams);
    if (val === 'All') {
      newParams.delete('status');
    } else {
      newParams.set('status', val.toLowerCase());
    }
    setSearchParams(newParams);
  };

  // Client-side search across customer name, email, product name, and message
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((e) => {
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();
      const nameMatch = e.full_name?.toLowerCase().includes(term);
      const emailMatch = e.email?.toLowerCase().includes(term);
      const messageMatch = e.message?.toLowerCase().includes(term);
      const productMatch =
        e.product?.name?.toLowerCase().includes(term) ||
        e.product_interest?.toLowerCase().includes(term);

      return nameMatch || emailMatch || messageMatch || productMatch;
    });
  }, [enquiries, searchTerm]);

  const getStatusBadge = (status: EnquiryStatus) => {
    switch (status) {
      case 'new':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
            New
          </span>
        );
      case 'reviewed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-900 border border-blue-200">
            Reviewed
          </span>
        );
      case 'contacted':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-900 border border-purple-200">
            Contacted
          </span>
        );
      case 'closed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-200">
            Closed
          </span>
        );
      case 'archived':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cream-200 text-forest-700 border border-cream-300">
            Archived
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-cream-100 text-forest-800">
            {status}
          </span>
        );
    }
  };

  const selectedProductObj = products.find((p) => p.id === productFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-cream-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-forest-100 text-forest-900 text-xs font-semibold tracking-wider uppercase mb-1">
            <Mail className="w-3.5 h-3.5" />
            <span>Communications CMS</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-forest-950">
            Customer &amp; Wholesale Enquiries
          </h1>
          <p className="text-xs text-forest-800/80">
            Review customer enquiries, verify product associations, and manage communication status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadData}
            className="p-2.5 rounded-full border border-cream-300 text-forest-800 hover:bg-cream-100 transition-colors"
            title="Refresh enquiries list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Database Storage Notice */}
      <div
        role="note"
        aria-label="Enquiry Storage Notice"
        className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-amber-900 text-xs leading-relaxed"
      >
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Database Storage Notice: </span>
          Enquiries are securely logged into the InsForge database. Setting status to &ldquo;Contacted&rdquo; records that an administrator has responded to the customer outside the system.
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-red-700 font-semibold hover:text-red-900 ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Active Filter Pill Bar (if arrived from Products Page or filtered) */}
      {productFilter !== 'all' && (
        <div className="flex items-center gap-2 p-3 rounded-2xl bg-forest-100/60 border border-forest-200 text-xs text-forest-950">
          <Filter className="w-3.5 h-3.5 text-forest-700 shrink-0" />
          <span>Filtered to product:</span>
          <strong className="font-semibold">
            {productFilter === 'general'
              ? 'General / Unassigned Enquiries'
              : selectedProductObj?.name || productFilter}
          </strong>
          <button
            type="button"
            onClick={() => handleProductFilterChange('all')}
            className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-forest-700 hover:text-forest-950 bg-white px-2 py-0.5 rounded-full border border-forest-300"
          >
            <X className="w-3 h-3" />
            <span>Clear Product Filter</span>
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white border border-cream-200 rounded-3xl p-5 shadow-subtle space-y-4">
        {/* Status Filter Buttons */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            {['All', 'New', 'Reviewed', 'Contacted', 'Closed', 'Archived'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => handleStatusFilterChange(status)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                  statusFilter.toLowerCase() === status.toLowerCase()
                    ? 'bg-forest-900 text-cream-100 shadow-xs'
                    : 'bg-cream-50 border border-cream-200 text-forest-900 hover:bg-cream-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Sort Order Toggle */}
          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-cream-300 text-xs font-medium text-forest-800 hover:bg-cream-50 transition-colors"
            title={`Toggle sort order (currently ${sortOrder === 'desc' ? 'newest first' : 'oldest first'})`}
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-forest-600" />
            <span>{sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}</span>
          </button>
        </div>

        {/* Product Filter Dropdown & Search Input */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-cream-100">
          {/* Product Filter Select */}
          <div className="md:col-span-5">
            <select
              aria-label="Filter enquiries by product"
              value={productFilter}
              onChange={(e) => handleProductFilterChange(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-xs font-medium focus:bg-white focus:border-forest-600 focus:outline-none"
            >
              <option value="all">All Products &amp; Enquiries</option>
              <option value="general">&bull; General Enquiries (No product)</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.category})
                </option>
              ))}
            </select>
          </div>

          {/* Search Input */}
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-forest-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by customer name, email, product, or message..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 focus:outline-none focus:border-forest-600 focus:bg-white transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-400 hover:text-forest-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Enquiries List Display */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-cream-200 p-16 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-forest-700 mx-auto" />
          <p className="text-sm text-forest-800">Loading enquiries from InsForge...</p>
        </div>
      ) : filteredEnquiries.length === 0 ? (
        <div className="bg-white rounded-3xl border border-cream-200 p-16 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-cream-100 text-forest-800 flex items-center justify-center mx-auto">
            <Mail className="w-7 h-7 text-forest-600" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-xl font-bold text-forest-950">
              No Enquiries Found
            </h3>
            <p className="text-xs text-forest-800/80 max-w-md mx-auto leading-relaxed">
              {searchTerm
                ? `No submissions matched "${searchTerm}". Try adjusting your keywords or clearing filters.`
                : productFilter !== 'all'
                ? 'No enquiries recorded for this product selection.'
                : 'No customer enquiries in this view.'}
            </p>
          </div>
          {(searchTerm || productFilter !== 'all' || statusFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                handleProductFilterChange('all');
                handleStatusFilterChange('All');
              }}
              className="px-4 py-2 rounded-full border border-cream-300 text-xs font-semibold text-forest-900 hover:bg-cream-100"
            >
              Reset All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-forest-700 font-mono px-2">
            Showing {filteredEnquiries.length} customer enquir{filteredEnquiries.length === 1 ? 'y' : 'ies'}
          </div>

          {filteredEnquiries.map((enquiry) => {
            const dateStr = new Date(enquiry.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            const associatedProduct =
              enquiry.product || (enquiry.product_id ? products.find((p) => p.id === enquiry.product_id) : null);

            return (
              <div
                key={enquiry.id}
                className="bg-white border border-cream-200 rounded-3xl p-6 shadow-subtle space-y-4 hover:border-forest-300 transition-colors"
              >
                {/* Header Row: Customer details, Product pill, Status, Date */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-cream-100">
                  <div className="flex items-start sm:items-center gap-3 flex-wrap">
                    <span className="font-serif text-lg font-bold text-forest-950">
                      {enquiry.full_name}
                    </span>
                    <a
                      href={`mailto:${enquiry.email}?subject=${encodeURIComponent(
                        `Fieldbitez Response: ${associatedProduct?.name || enquiry.product_interest || 'Enquiry'}`
                      )}`}
                      className="text-xs text-forest-700 hover:text-forest-950 font-mono underline hover:no-underline flex items-center gap-1"
                      title="Compose email response in default email client"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{enquiry.email}</span>
                    </a>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {getStatusBadge(enquiry.status)}
                    <span className="text-xs text-forest-700/70 font-mono flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-forest-500" />
                      <span>{dateStr}</span>
                    </span>
                  </div>
                </div>

                {/* Association & Metadata Row */}
                <div className="flex items-center justify-between gap-4 flex-wrap text-xs">
                  {/* Product or General Enquiry Indicator */}
                  {associatedProduct ? (
                    <div className="flex items-center gap-2.5 bg-cream-50 p-2 rounded-xl border border-cream-200">
                      <img
                        src={associatedProduct.image_url}
                        alt={associatedProduct.name}
                        className="w-8 h-8 rounded-lg object-contain bg-white border border-cream-200 p-0.5 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-forest-950">
                          {associatedProduct.name}
                        </div>
                        <div className="text-[10px] text-forest-700 flex items-center gap-1">
                          <span>{associatedProduct.category}</span>
                          <span>&bull;</span>
                          <span className="font-mono">{associatedProduct.pack_size}</span>
                        </div>
                      </div>
                    </div>
                  ) : enquiry.product_interest ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-cream-100 text-forest-900 border border-cream-200 font-medium">
                      <Package className="w-3.5 h-3.5 text-forest-700" />
                      <span>Interest: {enquiry.product_interest}</span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-cream-100 text-forest-800 border border-cream-200">
                      <Sprout className="w-3.5 h-3.5 text-forest-600" />
                      <span>General Enquiry (No Product Assigned)</span>
                    </div>
                  )}

                  <div className="text-xs text-forest-700">
                    <span className="font-medium text-forest-600">Type:</span>{' '}
                    <span className="font-semibold text-forest-950">{enquiry.enquiry_type}</span>
                  </div>
                </div>

                {/* Message Excerpt / Content */}
                <div className="bg-cream-50/70 border border-cream-200 rounded-2xl p-4 text-xs text-forest-950 leading-relaxed whitespace-pre-wrap">
                  {enquiry.message}
                </div>

                {/* Bottom Action Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-cream-100">
                  {/* Status transitions buttons */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-mono uppercase text-forest-600 mr-1">
                      Set Status:
                    </span>
                    {enquiry.status !== 'reviewed' && (
                      <button
                        type="button"
                        aria-label="Mark as reviewed"
                        onClick={() => handleStatusChange(enquiry.id, 'reviewed')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-900 hover:bg-blue-100 border border-blue-200 text-xs font-semibold transition-colors"
                      >
                        <CheckSquare className="w-3 h-3" />
                        <span>Reviewed</span>
                      </button>
                    )}
                    {enquiry.status !== 'contacted' && (
                      <button
                        type="button"
                        aria-label="Mark as contacted"
                        onClick={() => handleStatusChange(enquiry.id, 'contacted')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-900 hover:bg-purple-100 border border-purple-200 text-xs font-semibold transition-colors"
                      >
                        <Send className="w-3 h-3" />
                        <span>Contacted</span>
                      </button>
                    )}
                    {enquiry.status !== 'closed' && (
                      <button
                        type="button"
                        aria-label="Mark as closed"
                        onClick={() => handleStatusChange(enquiry.id, 'closed')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold transition-colors"
                      >
                        <CheckCircle className="w-3 h-3" />
                        <span>Closed</span>
                      </button>
                    )}
                    {enquiry.status !== 'archived' && (
                      <button
                        type="button"
                        aria-label="Mark as archived"
                        onClick={() => handleStatusChange(enquiry.id, 'archived')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cream-100 text-forest-800 hover:bg-cream-200 border border-cream-300 text-xs font-medium transition-colors"
                      >
                        <Archive className="w-3 h-3" />
                        <span>Archive</span>
                      </button>
                    )}
                  </div>

                  {/* Detail modal button & Delete action */}
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setActiveEnquiry(enquiry)}
                      className="px-3 py-1.5 rounded-lg border border-cream-300 bg-white hover:bg-cream-50 text-xs font-semibold text-forest-900 transition-colors"
                    >
                      Full Details
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingEnquiry(enquiry)}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-800 transition-colors"
                      title="Delete enquiry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Detail Modal */}
      {activeEnquiry && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-xs"
        >
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-modal border border-cream-200 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-cream-200">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-forest-700" />
                <h2 className="font-serif text-2xl font-bold text-forest-950">
                  Enquiry Record Details
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveEnquiry(null)}
                className="p-1.5 rounded-lg text-forest-600 hover:text-forest-950 hover:bg-cream-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer Contact Details */}
            <div className="bg-cream-50 rounded-2xl p-5 border border-cream-200 space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between border-b border-cream-200 pb-2">
                <span className="text-forest-700">Customer Name:</span>
                <span className="font-bold text-forest-950">{activeEnquiry.full_name}</span>
              </div>
              <div className="flex items-center justify-between border-b border-cream-200 pb-2">
                <span className="text-forest-700">Email Address:</span>
                <a
                  href={`mailto:${activeEnquiry.email}`}
                  className="font-mono text-forest-900 underline font-semibold flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{activeEnquiry.email}</span>
                </a>
              </div>
              <div className="flex items-center justify-between border-b border-cream-200 pb-2">
                <span className="text-forest-700">Submission Date:</span>
                <span className="font-mono text-forest-900">
                  {new Date(activeEnquiry.created_at).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-forest-700">Current Status:</span>
                <span>{getStatusBadge(activeEnquiry.status)}</span>
              </div>
            </div>

            {/* Linked Product Information */}
            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-forest-700 font-bold">
                Associated Product
              </h3>
              {activeEnquiry.product ? (
                <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-cream-200 shadow-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeEnquiry.product.image_url}
                      alt={activeEnquiry.product.name}
                      className="w-14 h-14 rounded-xl object-contain bg-cream-50 border border-cream-200 p-1"
                    />
                    <div>
                      <div className="font-bold text-forest-950 font-serif text-base">
                        {activeEnquiry.product.name}
                      </div>
                      <div className="text-xs text-forest-700 flex items-center gap-2 mt-0.5">
                        <span className="px-2 py-0.5 rounded bg-cream-100 font-medium">
                          {activeEnquiry.product.category}
                        </span>
                        <span>&bull;</span>
                        <span className="font-mono">{activeEnquiry.product.pack_size}</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/admin/products/${activeEnquiry.product.id}/edit`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-cream-300 text-xs font-semibold text-forest-900 hover:bg-cream-100"
                  >
                    <span>View Product</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : activeEnquiry.product_interest ? (
                <div className="p-3 bg-cream-50 rounded-xl border border-cream-200 text-xs font-medium text-forest-950">
                  Specified product interest: {activeEnquiry.product_interest}
                </div>
              ) : (
                <div className="p-3 bg-cream-50 rounded-xl border border-cream-200 text-xs text-forest-700 flex items-center gap-2">
                  <Sprout className="w-4 h-4 text-forest-600" />
                  <span>General Botanical Enquiry — No specific product associated.</span>
                </div>
              )}
            </div>

            {/* Complete Customer Message */}
            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-forest-700 font-bold">
                Customer Message
              </h3>
              <div className="bg-cream-50/70 p-4 rounded-2xl border border-cream-200 text-xs text-forest-950 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                {activeEnquiry.message}
              </div>
            </div>

            {/* Status Transition Options */}
            <div className="space-y-2 pt-2 border-t border-cream-200">
              <div className="text-xs font-semibold text-forest-900">
                Update Status Record:
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {(['new', 'reviewed', 'contacted', 'closed', 'archived'] as EnquiryStatus[]).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={isUpdatingStatus || activeEnquiry.status === st}
                      onClick={() => handleStatusChange(activeEnquiry.id, st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors capitalize ${
                        activeEnquiry.status === st
                          ? 'bg-forest-900 text-cream-100 shadow-xs'
                          : 'bg-white border border-cream-300 text-forest-900 hover:bg-cream-100 disabled:opacity-50'
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-cream-200">
              <a
                href={`mailto:${activeEnquiry.email}?subject=${encodeURIComponent(
                  `Fieldbitez Enquiry Response: ${activeEnquiry.product?.name || activeEnquiry.product_interest || 'Botanical Harvest'}`
                )}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-forest-900 text-cream-100 text-xs font-semibold hover:bg-forest-800 transition-colors shadow-subtle"
              >
                <Mail className="w-4 h-4" />
                <span>Compose Email Reply</span>
              </a>

              <button
                type="button"
                onClick={() => setActiveEnquiry(null)}
                className="px-5 py-2.5 rounded-full border border-cream-300 text-forest-800 text-xs font-semibold hover:bg-cream-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deletion Confirmation Modal */}
      {deletingEnquiry && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-xs"
        >
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-modal border border-cream-200 space-y-6">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-forest-950">
                Confirm Enquiry Deletion
              </h2>
              <p className="text-xs text-forest-800/80 leading-relaxed">
                Are you sure you want to delete the enquiry from{' '}
                <strong className="text-forest-950">{deletingEnquiry.full_name}</strong>?
                This record will be permanently deleted from the database.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingEnquiry(null)}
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
                  <span>Delete Enquiry</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
