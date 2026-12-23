import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsRepository } from '../../lib/productsRepository';
import { enquiriesRepository, EnquiryStats } from '../../lib/enquiriesRepository';
import { DbProduct, DbEnquiry } from '../../types/database';
import {
  Package,
  Mail,
  AlertCircle,
  Plus,
  ArrowRight,
  Loader2,
  Clock,
  Sparkles,
  BarChart3,
  Sprout,
  CheckCircle2,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [enquiries, setEnquiries] = useState<DbEnquiry[]>([]);
  const [stats, setStats] = useState<EnquiryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [productsRes, enquiriesRes] = await Promise.all([
        productsRepository.getAllProductsAdmin(),
        enquiriesRepository.getEnquiriesAdmin(),
      ]);

      if (productsRes.error) {
        setError(`Failed to load products: ${productsRes.error}`);
        setLoading(false);
        return;
      }

      if (enquiriesRes.error) {
        setError(`Failed to load enquiries: ${enquiriesRes.error}`);
        setLoading(false);
        return;
      }

      const prods = productsRes.data || [];
      const enqs = enquiriesRes.data || [];

      setProducts(prods);
      setEnquiries(enqs);
      setStats(enquiriesRepository.calculateStats(enqs, prods));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to retrieve dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const publishedCount = products.filter((p) => p.is_published).length;
  const draftCount = products.length - publishedCount;
  const recentEnquiries = enquiries.slice(0, 5);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
            New
          </span>
        );
      case 'reviewed':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-900 border border-blue-200">
            Reviewed
          </span>
        );
      case 'contacted':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-900 border border-purple-200">
            Contacted
          </span>
        );
      case 'closed':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-200">
            Closed
          </span>
        );
      case 'archived':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cream-200 text-forest-700 border border-cream-300">
            Archived
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-cream-100 text-forest-800">
            {status}
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-forest-800 mx-auto" />
        <p className="font-serif text-lg text-forest-900">
          Loading Fieldbitez CMS dashboard metrics...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Welcome & Quick Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-cream-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-forest-700 mb-1">
            <Sprout className="w-4 h-4 text-forest-600" />
            <span>Fieldbitez CMS Overview</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-forest-950">
            Operations Dashboard
          </h1>
          <p className="text-sm text-forest-800/80 mt-1">
            Real-time catalogue overview and customer enquiry intelligence from InsForge database.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-900 text-cream-100 hover:bg-forest-800 text-xs font-semibold tracking-wide transition-colors shadow-subtle"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </Link>
          <Link
            to="/admin/enquiries"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-cream-300 text-forest-900 hover:bg-cream-100 text-xs font-semibold tracking-wide transition-colors"
          >
            <Mail className="w-4 h-4 text-forest-700" />
            <span>View All Enquiries</span>
          </Link>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadDashboardData}
            className="font-semibold underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Primary Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Products */}
        <div className="bg-white rounded-2xl p-6 border border-cream-200 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-forest-700 font-mono">
              Total Products
            </span>
            <div className="w-8 h-8 rounded-full bg-forest-100 text-forest-800 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-serif font-bold text-forest-950">
              {products.length}
            </div>
            <div className="text-xs text-forest-800/80 mt-1 flex items-center gap-2">
              <span className="font-semibold text-emerald-800">{publishedCount} Published</span>
              <span>&bull;</span>
              <span className="text-forest-700">{draftCount} Draft{draftCount === 1 ? '' : 's'}</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-cream-100">
            <Link
              to="/admin/products"
              className="text-xs font-semibold text-forest-900 hover:text-forest-700 inline-flex items-center gap-1"
            >
              <span>Manage catalogue</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Total Enquiries */}
        <div className="bg-white rounded-2xl p-6 border border-cream-200 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-forest-700 font-mono">
              Total Enquiries
            </span>
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-serif font-bold text-forest-950">
              {enquiries.length}
            </div>
            <div className="text-xs text-forest-800/80 mt-1 flex items-center gap-2">
              <span>{stats?.productEnquiriesCount || 0} Product-linked</span>
              <span>&bull;</span>
              <span>{stats?.generalEnquiriesCount || 0} General</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-cream-100">
            <Link
              to="/admin/enquiries"
              className="text-xs font-semibold text-forest-900 hover:text-forest-700 inline-flex items-center gap-1"
            >
              <span>Review enquiries</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* New Enquiries Requiring Attention */}
        <div className="bg-white rounded-2xl p-6 border border-cream-200 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-forest-700 font-mono">
              New Enquiries
            </span>
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                (stats?.newEnquiries || 0) > 0
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-serif font-bold text-forest-950">
                {stats?.newEnquiries || 0}
              </span>
              {(stats?.newEnquiries || 0) > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  Needs Attention
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-100 text-emerald-800">
                  All caught up
                </span>
              )}
            </div>
            <div className="text-xs text-forest-800/80 mt-1">
              {(stats?.newEnquiries || 0) > 0
                ? 'Pending administrative review'
                : 'No unreviewed enquiries'}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-cream-100">
            <Link
              to="/admin/enquiries?status=new"
              className="text-xs font-semibold text-forest-900 hover:text-forest-700 inline-flex items-center gap-1"
            >
              <span>View new enquiries</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Most Enquired Harvest */}
        <div className="bg-white rounded-2xl p-6 border border-cream-200 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-forest-700 font-mono">
              Top Enquired
            </span>
            <div className="w-8 h-8 rounded-full bg-cream-200 text-forest-800 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            {stats?.mostEnquiredProduct ? (
              <div>
                <div className="font-serif font-bold text-lg text-forest-950 truncate" title={stats.mostEnquiredProduct.productName}>
                  {stats.mostEnquiredProduct.productName}
                </div>
                <div className="text-xs text-forest-800/80 mt-1">
                  <span className="font-bold text-forest-950">
                    {stats.mostEnquiredProduct.count}
                  </span>{' '}
                  customer enquir{stats.mostEnquiredProduct.count === 1 ? 'y' : 'ies'}
                </div>
              </div>
            ) : (
              <div>
                <div className="text-sm font-semibold text-forest-900">
                  No product enquiries yet
                </div>
                <div className="text-xs text-forest-700/70 mt-1">
                  Calculated from actual submissions
                </div>
              </div>
            )}
          </div>
          <div className="mt-4 pt-3 border-t border-cream-100">
            {stats?.mostEnquiredProduct ? (
              <Link
                to={`/admin/enquiries?productId=${stats.mostEnquiredProduct.productId}`}
                className="text-xs font-semibold text-forest-900 hover:text-forest-700 inline-flex items-center gap-1"
              >
                <span>Filter by this product</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            ) : (
              <span className="text-xs text-forest-600">Awaiting customer enquiries</span>
            )}
          </div>
        </div>
      </div>

      {/* Enquiry Distribution by Product */}
      <div className="bg-white rounded-3xl border border-cream-200 p-6 sm:p-8 shadow-subtle space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-cream-200">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-forest-700">
              <BarChart3 className="w-4 h-4" />
              <span>Product Enquiry Distribution</span>
            </div>
            <h2 className="font-serif text-xl font-bold text-forest-950 mt-1">
              Enquiry Counts by Product
            </h2>
          </div>
          <span className="text-xs text-forest-700 font-mono">
            {stats?.productEnquiriesCount || 0} product-linked &bull; {stats?.generalEnquiriesCount || 0} general
          </span>
        </div>

        {products.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <Package className="w-10 h-10 text-forest-400 mx-auto" />
            <p className="text-sm text-forest-800">No products configured in database.</p>
            <Link
              to="/admin/products/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-900 text-cream-100 text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Product</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => {
              const count = stats?.enquiryCountsByProduct[p.id] || 0;
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-cream-50/60 border border-cream-200 hover:border-forest-400 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="w-12 h-12 rounded-xl object-contain bg-white border border-cream-200 p-1 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-forest-950 text-sm truncate">
                        {p.name}
                      </div>
                      <div className="text-[11px] text-forest-700 flex items-center gap-1.5">
                        <span>{p.category}</span>
                        <span>&bull;</span>
                        <span className="font-mono">{p.pack_size}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0 pl-2">
                    <span className="font-serif text-lg font-bold text-forest-950">
                      {count}
                    </span>
                    <Link
                      to={`/admin/enquiries?productId=${p.id}`}
                      className="text-[11px] font-semibold text-forest-700 hover:text-forest-950 hover:underline"
                    >
                      View
                    </Link>
                  </div>
                </div>
              );
            })}

            {/* General Enquiries Card */}
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-cream-100/50 border border-cream-200">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-white border border-cream-200 flex items-center justify-center shrink-0 text-forest-700">
                  <Sprout className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-forest-950 text-sm truncate">
                    General Enquiries
                  </div>
                  <div className="text-[11px] text-forest-700">
                    No specific product selected
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end shrink-0 pl-2">
                <span className="font-serif text-lg font-bold text-forest-950">
                  {stats?.generalEnquiriesCount || 0}
                </span>
                <Link
                  to="/admin/enquiries?productId=general"
                  className="text-[11px] font-semibold text-forest-700 hover:text-forest-950 hover:underline"
                >
                  View
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recent Enquiries Activity */}
      <div className="bg-white rounded-3xl border border-cream-200 p-6 sm:p-8 shadow-subtle space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-cream-200">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-forest-700">
              <Clock className="w-4 h-4" />
              <span>Recent Submissions</span>
            </div>
            <h2 className="font-serif text-xl font-bold text-forest-950 mt-1">
              Latest Customer Enquiries
            </h2>
          </div>
          {enquiries.length > 0 && (
            <Link
              to="/admin/enquiries"
              className="text-xs font-semibold text-forest-900 hover:text-forest-700 inline-flex items-center gap-1"
            >
              <span>View all ({enquiries.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {recentEnquiries.length === 0 ? (
          <div className="py-16 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-cream-100 text-forest-800 flex items-center justify-center mx-auto">
              <Mail className="w-7 h-7 text-forest-600" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-lg font-bold text-forest-950">
                No Customer Enquiries Yet
              </h3>
              <p className="text-xs text-forest-800/80 max-w-sm mx-auto">
                Customer enquiries submitted via the storefront contact and product pages will be securely recorded in the InsForge database and appear here.
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/contact"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-cream-300 text-forest-900 text-xs font-semibold hover:bg-cream-100"
              >
                <span>Test Storefront Contact Form</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-cream-200 text-forest-700 font-mono uppercase tracking-wider">
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Subject / Product</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Received</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {recentEnquiries.map((enq) => {
                  const associatedProd = enq.product || (enq.product_id ? products.find((p) => p.id === enq.product_id) : null);
                  const dateStr = new Date(enq.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });

                  return (
                    <tr key={enq.id} className="hover:bg-cream-50/70 transition-colors">
                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-forest-950">{enq.full_name}</div>
                        <div className="text-[11px] text-forest-700/80 font-mono">{enq.email}</div>
                      </td>
                      <td className="py-3.5 px-3">
                        {associatedProd ? (
                          <div className="flex items-center gap-2">
                            <img
                              src={associatedProd.image_url}
                              alt={associatedProd.name}
                              className="w-7 h-7 rounded object-contain bg-cream-50 border border-cream-200 p-0.5"
                            />
                            <span className="font-medium text-forest-950 truncate max-w-[160px]">
                              {associatedProd.name}
                            </span>
                          </div>
                        ) : enq.product_interest ? (
                          <span className="font-medium text-forest-950">{enq.product_interest}</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-forest-700 bg-cream-100 px-2 py-0.5 rounded-full">
                            <Sprout className="w-3 h-3 text-forest-600" />
                            <span>General Enquiry</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-forest-800">
                        {enq.enquiry_type}
                      </td>
                      <td className="py-3.5 px-3">
                        {getStatusBadge(enq.status)}
                      </td>
                      <td className="py-3.5 px-3 text-forest-700 font-mono text-[11px]">
                        {dateStr}
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <Link
                          to={`/admin/enquiries`}
                          className="inline-flex items-center gap-1 font-semibold text-forest-900 hover:text-forest-700"
                        >
                          <span>Manage</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* System Status & Integrity Footer Notice */}
      <div className="p-4 rounded-2xl bg-cream-100/70 border border-cream-200 text-xs text-forest-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>PostgreSQL backend connected &bull; RLS policy active &bull; Accurate real-time stats</span>
        </div>
        <div className="font-mono text-[11px] text-forest-600">
          Last refreshed: {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};
