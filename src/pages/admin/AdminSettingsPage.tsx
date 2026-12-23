import React, { useState, useEffect, useMemo } from 'react';
import { settingsRepository } from '../../lib/settingsRepository';
import { productsRepository } from '../../lib/productsRepository';
import { DbSiteSettings, DbProduct, ProductsPerRow, CatalogueOrder, StoreStatus, ContactMethod } from '../../types/database';
import { useSiteSettings } from '../../context/SettingsContext';
import {
  Settings,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle,
  Upload,
  Globe,
  Sliders,
  Mail,
  Palette,
  Store,
  Eye,
  Shield,
  Info,
  Server,
  AlertTriangle,
} from 'lucide-react';

type TabKey = 'general' | 'appearance' | 'products' | 'enquiries' | 'seo' | 'system';

export const AdminSettingsPage: React.FC = () => {
  const { refreshSettings } = useSiteSettings();
  const [activeTab, setActiveTab] = useState<TabKey>('general');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<DbSiteSettings | null>(null);
  const [initialData, setInitialData] = useState<DbSiteSettings | null>(null);

  // Products list for featured product selector
  const [products, setProducts] = useState<DbProduct[]>([]);

  // Confirmation modal state for disruptive actions
  const [showEnquiryWarningModal, setShowEnquiryWarningModal] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);

    settingsRepository
      .getSettings()
      .then((settingsRes) => {
        if (settingsRes.error) {
          setError(settingsRes.error);
        } else if (settingsRes.data) {
          setFormData(settingsRes.data);
          setInitialData(settingsRes.data);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to fetch settings');
        setLoading(false);
      });

    productsRepository
      .getAllProductsAdmin()
      .then((productsRes) => {
        if (productsRes?.data) {
          setProducts(productsRes.data);
        }
      })
      .catch(() => {});
  }, []);

  // Track if changes are made
  const isDirty = useMemo(() => {
    if (!formData || !initialData) return false;
    return JSON.stringify(formData) !== JSON.stringify(initialData);
  }, [formData, initialData]);

  const handleFieldChange = <K extends keyof DbSiteSettings>(key: K, value: DbSiteSettings[K]) => {
    setFormData((prev) => {
      if (!prev) return prev;
      return { ...prev, [key]: value };
    });
    setError(null);
  };

  const handleContactMethodToggle = (method: ContactMethod) => {
    if (!formData) return;
    const current = formData.contact_methods || [];
    const updated = current.includes(method)
      ? current.filter((m) => m !== method)
      : [...current, method];
    handleFieldChange('contact_methods', updated);
  };

  const handleAssetUpload = async (field: 'logo_url' | 'favicon_url' | 'social_share_image_url', file: File) => {
    setIsUploading(field);
    setError(null);
    try {
      const { url, error: uploadError } = await settingsRepository.uploadAsset(file);
      if (uploadError || !url) {
        setError(uploadError || 'Asset upload failed');
      } else {
        handleFieldChange(field, url);
        setSuccess(`${field.replace('_url', '').replace('_', ' ')} uploaded successfully.`);
        setTimeout(() => setSuccess(null), 3000);
      }
    } finally {
      setIsUploading(null);
    }
  };

  const handleEnquiryToggleRequest = (newValue: boolean) => {
    if (!newValue) {
      // Disabling enquiries is disruptive: trigger confirmation dialog
      setShowEnquiryWarningModal(true);
    } else {
      handleFieldChange('enquiries_enabled', true);
    }
  };

  const confirmDisableEnquiries = () => {
    handleFieldChange('enquiries_enabled', false);
    setShowEnquiryWarningModal(false);
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formData) return;

    setError(null);
    setSuccess(null);

    // Frontend validations
    if (!formData.brand_name.trim() || !formData.contact_email.trim()) {
      setError('Brand name and contact email are required.');
      return;
    }
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(formData.contact_email.trim())) {
      setError('A valid contact email address is required.');
      return;
    }

    setIsSaving(true);
    const { data: updated, error: updateError } = await settingsRepository.updateSettings(formData);
    setIsSaving(false);

    if (updateError || !updated) {
      setError(updateError || 'Failed to save settings.');
    } else {
      setFormData(updated);
      setInitialData(updated);
      await refreshSettings();
      setSuccess('Store configuration updated and persisted successfully.');
      setTimeout(() => setSuccess(null), 4000);
    }
  };

  if (loading || !formData) {
    return (
      <div className="bg-white rounded-3xl border border-cream-200 p-16 text-center shadow-subtle">
        <Loader2 className="w-10 h-10 animate-spin text-forest-700 mx-auto mb-4" />
        <h2 className="font-serif text-lg font-bold text-forest-950">Loading Store Configuration</h2>
        <p className="text-xs text-forest-800/80 mt-1">Fetching settings securely from InsForge database...</p>
      </div>
    );
  }

  const tabs: { key: TabKey; label: string; icon: React.FC<{ className?: string }> }[] = [
    { key: 'general', label: 'General & Brand', icon: Globe },
    { key: 'appearance', label: 'Appearance', icon: Palette },
    { key: 'products', label: 'Product Display', icon: Sliders },
    { key: 'enquiries', label: 'Enquiries & Ordering', icon: Mail },
    { key: 'seo', label: 'SEO & Social', icon: Eye },
    { key: 'system', label: 'Store Status & System', icon: Store },
  ];

  return (
    <div className="space-y-8 max-w-5xl pb-16">
      {/* Header and Save Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-cream-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-forest-100 text-forest-900 text-xs font-semibold tracking-wider uppercase mb-1">
            <Settings className="w-3.5 h-3.5" />
            <span>Store Configuration Center</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-forest-950">
            Site &amp; Store Settings
          </h1>
          <p className="text-xs text-forest-800/80">
            Configure global brand details, storefront appearance, product layouts, enquiry policies, and store status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isDirty && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-200">
              <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse" />
              <span>Unsaved changes</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={isSaving || !isDirty}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-forest-900 text-cream-100 text-xs font-semibold uppercase tracking-wider hover:bg-forest-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-subtle hover:shadow-card"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div role="alert" className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <div className="space-y-0.5">
            <span className="font-semibold block">Configuration Error</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {success && (
        <div role="status" className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-3">
          <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {/* Responsive Tab Bar */}
      <div className="border-b border-cream-200 bg-white rounded-2xl p-1.5 shadow-subtle overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-forest-900 text-cream-100 shadow-sm'
                    : 'text-forest-800 hover:text-forest-950 hover:bg-cream-100/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-forest-200' : 'text-forest-600'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panels */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* ======================================================== */}
        {/* TAB 1: GENERAL & BRAND */}
        {/* ======================================================== */}
        {activeTab === 'general' && (
          <div className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-10 shadow-subtle space-y-6">
            <div className="border-b border-cream-200 pb-4">
              <h2 className="font-serif text-xl font-bold text-forest-950">General &amp; Brand Identity</h2>
              <p className="text-xs text-forest-700">Essential brand naming, corporate narrative, and primary communications.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Brand Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.brand_name}
                  onChange={(e) => handleFieldChange('brand_name', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="e.g. Fieldbitez"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Tagline / Sub-label
                </label>
                <input
                  type="text"
                  value={formData.tagline || ''}
                  onChange={(e) => handleFieldChange('tagline', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="e.g. Pure Botanical Powders & Organic Concentrates"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                Short Brand Description
              </label>
              <textarea
                rows={3}
                value={formData.brand_description || ''}
                onChange={(e) => handleFieldChange('brand_description', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                placeholder="High-level botanical summary used across brand overviews..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Contact Email <span className="text-red-600">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.contact_email}
                  onChange={(e) => handleFieldChange('contact_email', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="info@fieldbitez.com"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.contact_phone || ''}
                  onChange={(e) => handleFieldChange('contact_phone', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="+1 (800) 555-0199"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  WhatsApp Contact
                </label>
                <input
                  type="tel"
                  value={formData.contact_whatsapp || ''}
                  onChange={(e) => handleFieldChange('contact_whatsapp', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="+1 (800) 555-0199"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Business / Operational Facility Address
                </label>
                <input
                  type="text"
                  value={formData.contact_address}
                  onChange={(e) => handleFieldChange('contact_address', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="Botanical Harvest Facilities"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Business Hours
                </label>
                <input
                  type="text"
                  value={formData.business_hours || ''}
                  onChange={(e) => handleFieldChange('business_hours', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="Monday - Friday, 9:00 AM - 6:00 PM EST"
                />
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: APPEARANCE */}
        {/* ======================================================== */}
        {activeTab === 'appearance' && (
          <div className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-10 shadow-subtle space-y-8">
            <div className="border-b border-cream-200 pb-4">
              <h2 className="font-serif text-xl font-bold text-forest-950">Storefront Appearance &amp; Copy</h2>
              <p className="text-xs text-forest-700">Logos, hero messaging, call-to-action buttons, and announcements.</p>
            </div>

            {/* Logo & Favicon uploaders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {/* Logo */}
              <div className="space-y-3 p-5 rounded-2xl bg-cream-50 border border-cream-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-forest-900">
                    Brand Logo
                  </label>
                  {formData.logo_url && (
                    <button
                      type="button"
                      onClick={() => handleFieldChange('logo_url', '')}
                      className="text-[11px] text-red-600 hover:underline"
                    >
                      Clear Logo
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl bg-white border border-cream-300 flex items-center justify-center p-2 overflow-hidden shadow-xs shrink-0">
                    {formData.logo_url ? (
                      <img src={formData.logo_url} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                    ) : (
                      <span className="text-[11px] text-forest-400 font-mono text-center">No Logo</span>
                    )}
                  </div>
                  <div className="space-y-2 flex-1">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-900 text-cream-100 text-xs font-medium hover:bg-forest-800 cursor-pointer transition-colors shadow-subtle">
                      {isUploading === 'logo_url' ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload New Logo</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleAssetUpload('logo_url', file);
                        }}
                      />
                    </label>
                    <p className="text-[11px] text-forest-700">PNG, SVG, or WebP. Stored in InsForge bucket.</p>
                  </div>
                </div>
              </div>

              {/* Favicon */}
              <div className="space-y-3 p-5 rounded-2xl bg-cream-50 border border-cream-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-forest-900">
                    Store Favicon
                  </label>
                  {formData.favicon_url && (
                    <button
                      type="button"
                      onClick={() => handleFieldChange('favicon_url', '')}
                      className="text-[11px] text-red-600 hover:underline"
                    >
                      Clear Favicon
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-white border border-cream-300 flex items-center justify-center p-2 overflow-hidden shadow-xs shrink-0">
                    {formData.favicon_url ? (
                      <img src={formData.favicon_url} alt="Favicon Preview" className="w-8 h-8 object-contain" />
                    ) : (
                      <span className="text-[10px] text-forest-400 font-mono text-center">Default</span>
                    )}
                  </div>
                  <div className="space-y-2 flex-1">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-900 text-cream-100 text-xs font-medium hover:bg-forest-800 cursor-pointer transition-colors shadow-subtle">
                      {isUploading === 'favicon_url' ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Favicon</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/x-icon,image/png,image/svg+xml"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleAssetUpload('favicon_url', file);
                        }}
                      />
                    </label>
                    <p className="text-[11px] text-forest-700">32x32px .ico or .png icon.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Homepage Hero Copy */}
            <div className="space-y-4 pt-4 border-t border-cream-200">
              <h3 className="font-serif text-lg font-bold text-forest-950">Homepage Hero Section</h3>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Hero Heading
                </label>
                <input
                  type="text"
                  value={formData.hero_heading || ''}
                  onChange={(e) => handleFieldChange('hero_heading', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="Colour from the field."
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Hero Supporting Text
                </label>
                <textarea
                  rows={2}
                  value={formData.hero_subheading || ''}
                  onChange={(e) => handleFieldChange('hero_subheading', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="Explore our range of fruit and vegetable powders..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                    Primary CTA Label
                  </label>
                  <input
                    type="text"
                    value={formData.hero_primary_cta_label || ''}
                    onChange={(e) => handleFieldChange('hero_primary_cta_label', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                    placeholder="Explore Products"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                    Secondary CTA Label
                  </label>
                  <input
                    type="text"
                    value={formData.hero_secondary_cta_label || ''}
                    onChange={(e) => handleFieldChange('hero_secondary_cta_label', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                    placeholder="Enquire to Order"
                  />
                </div>
              </div>
            </div>

            {/* Announcement Banner */}
            <div className="space-y-4 pt-4 border-t border-cream-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-lg font-bold text-forest-950">Store Announcement Banner</h3>
                  <p className="text-xs text-forest-700">Displays a prominent botanical notification ribbon at the top of every public page.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.announcement_banner_enabled !== false}
                    onChange={(e) => handleFieldChange('announcement_banner_enabled', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-cream-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-forest-900"></div>
                </label>
              </div>

              <div className="space-y-1.5">
                <input
                  type="text"
                  value={formData.announcement_banner_text || ''}
                  onChange={(e) => handleFieldChange('announcement_banner_text', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="Free international sample shipping for verified commercial culinary partners."
                />
              </div>
            </div>

            {/* Footer description */}
            <div className="space-y-1.5 pt-4 border-t border-cream-200">
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                Footer Description
              </label>
              <textarea
                rows={2}
                value={formData.footer_description || ''}
                onChange={(e) => handleFieldChange('footer_description', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                placeholder="Fieldbitez crafts sustainably harvested, nutrient-rich fruit and vegetable powders..."
              />
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: PRODUCT DISPLAY */}
        {/* ======================================================== */}
        {activeTab === 'products' && (
          <div className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-10 shadow-subtle space-y-8">
            <div className="border-b border-cream-200 pb-4">
              <h2 className="font-serif text-xl font-bold text-forest-950">Product Display &amp; Catalogue Preferences</h2>
              <p className="text-xs text-forest-700">Configure catalogue density, default pack labels, sorting, and featured selections.</p>
            </div>

            {/* Pack Size Notice Box */}
            <div className="bg-cream-100/70 border border-cream-300 rounded-2xl p-5 flex items-start gap-3.5 text-forest-900 text-xs">
              <Info className="w-5 h-5 text-forest-700 shrink-0 mt-0.5" />
              <div className="space-y-1 leading-relaxed">
                <span className="font-bold text-forest-950 block">Authoritative Product Weight Rule</span>
                <p>
                  The default pack-size setting establishes the storewide label for new items and general branding. It will <strong>never silently overwrite individually configured product weights</strong>; each product's specific pack size remains authoritative.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Default pack size */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Default Pack-Size Label
                </label>
                <input
                  type="text"
                  required
                  value={formData.standard_pack_size}
                  onChange={(e) => handleFieldChange('standard_pack_size', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm font-mono focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="100 g"
                />
              </div>

              {/* Featured product selector */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Featured Product Showcase
                </label>
                <select
                  value={formData.featured_product_id || ''}
                  onChange={(e) => handleFieldChange('featured_product_id', e.target.value || null)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                >
                  <option value="">&bull; None (Standard Signature Showcase)</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.category} &bull; {p.pack_size})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Density / Products Per Row */}
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                Products Per Row (Catalogue Density)
              </label>
              <div className="grid grid-cols-3 gap-4">
                {([2, 3, 4] as ProductsPerRow[]).map((density) => {
                  const isSelected = (formData.products_per_row || 3) === density;
                  return (
                    <button
                      key={density}
                      type="button"
                      onClick={() => handleFieldChange('products_per_row', density)}
                      className={`p-4 rounded-2xl border text-center transition-all ${
                        isSelected
                          ? 'border-forest-900 bg-forest-900 text-cream-100 shadow-sm'
                          : 'border-cream-300 bg-cream-50/50 text-forest-900 hover:bg-cream-100'
                      }`}
                    >
                      <div className="text-xl font-bold font-serif mb-1">{density} Columns</div>
                      <div className={`text-[11px] ${isSelected ? 'text-forest-200' : 'text-forest-700'}`}>
                        {density === 2 ? 'Large Showcase Cards' : density === 3 ? 'Standard Balanced Grid' : 'Compact Grid View'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Catalogue display order & category filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Catalogue Display Order
                </label>
                <select
                  value={formData.catalogue_order || 'name_asc'}
                  onChange={(e) => handleFieldChange('catalogue_order', e.target.value as CatalogueOrder)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                >
                  <option value="name_asc">Alphabetical: A to Z</option>
                  <option value="name_desc">Alphabetical: Z to A</option>
                  <option value="created_desc">Chronological: Newest Additions First</option>
                  <option value="category">Categorical: Fruit Powders then Vegetable Powders</option>
                </select>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Category Filter Buttons
                </label>
                <div className="flex items-center justify-between p-3.5 rounded-xl border border-cream-300 bg-cream-50/50">
                  <span className="text-xs text-forest-900 font-medium">Show category filter pills on catalogue page</span>
                  <input
                    type="checkbox"
                    checked={formData.show_category_filters !== false}
                    onChange={(e) => handleFieldChange('show_category_filters', e.target.checked)}
                    className="w-4 h-4 text-forest-900 rounded focus:ring-forest-700"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: ENQUIRIES & ORDERING */}
        {/* ======================================================== */}
        {activeTab === 'enquiries' && (
          <div className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-10 shadow-subtle space-y-8">
            <div className="border-b border-cream-200 pb-4">
              <h2 className="font-serif text-xl font-bold text-forest-950">Enquiries &amp; Customer Ordering</h2>
              <p className="text-xs text-forest-700">Govern enquiry acceptance, customer confirmation messages, and contact channels.</p>
            </div>

            {/* Storage & Integration Disclaimer */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3.5 text-amber-900 text-xs">
              <Shield className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1 leading-relaxed">
                <span className="font-bold text-amber-950 block">Database Storage &amp; Email Delivery Notice</span>
                <p>
                  Enquiries are stored in the InsForge PostgreSQL database for administrative review in <code className="bg-amber-100 px-1 py-0.5 rounded">/admin/enquiries</code>. Automated email delivery is not configured unless a verified external email integration (e.g. Resend or SMTP) is wired.
                </p>
                <p className="text-amber-800/90 mt-1">
                  Server-side security: Disabling enquiries is enforced directly by PostgreSQL Row-Level Security (<code className="bg-amber-100 px-1 py-0.5 rounded">enquiries_insert_enabled_policy</code>), preventing unauthorized inserts even if bypassed on the frontend.
                </p>
              </div>
            </div>

            {/* Toggle Enable/Disable Enquiries */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-cream-50 border border-cream-200">
              <label htmlFor="enquiries_enabled_toggle" className="cursor-pointer">
                <div className="font-semibold text-forest-950 text-sm">
                  Accept New Enquiry Submissions
                </div>
                <div className="text-xs text-forest-700 mt-0.5">
                  When disabled, visitors cannot submit enquiries and the contact form displays an administrative notice.
                </div>
              </label>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  id="enquiries_enabled_toggle"
                  aria-label="Accept New Enquiry Submissions"
                  type="checkbox"
                  checked={formData.enquiries_enabled !== false}
                  onChange={(e) => handleEnquiryToggleRequest(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-12 h-6 bg-cream-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-forest-900"></div>
              </label>
            </div>

            {/* Enabled contact methods */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                Enabled Customer Contact Methods
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { key: 'email' as ContactMethod, label: 'Email Inquiries', desc: formData.contact_email },
                  { key: 'phone' as ContactMethod, label: 'Phone Support', desc: formData.contact_phone || 'Not set' },
                  { key: 'whatsapp' as ContactMethod, label: 'WhatsApp Dispatch', desc: formData.contact_whatsapp || 'Not set' },
                ].map((item) => {
                  const isChecked = (formData.contact_methods || []).includes(item.key);
                  return (
                    <label
                      key={item.key}
                      className={`p-4 rounded-2xl border flex items-start gap-3 cursor-pointer transition-all ${
                        isChecked
                          ? 'border-forest-800 bg-forest-50/60 text-forest-950'
                          : 'border-cream-300 bg-cream-50/50 text-forest-800'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleContactMethodToggle(item.key)}
                        className="w-4 h-4 text-forest-900 rounded focus:ring-forest-700 mt-0.5"
                      />
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold block">{item.label}</span>
                        <span className="text-[11px] text-forest-600 block truncate">{item.desc}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Confirmation & Default Message */}
            <div className="space-y-6 pt-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Confirmation Message (Displayed Upon Successful Submission)
                </label>
                <textarea
                  rows={3}
                  value={formData.enquiry_confirmation_message || ''}
                  onChange={(e) => handleFieldChange('enquiry_confirmation_message', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="Thank you for reaching out. Your enquiry has been received..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                  Default Pre-filled Enquiry Message
                </label>
                <textarea
                  rows={2}
                  value={formData.default_enquiry_message || ''}
                  onChange={(e) => handleFieldChange('default_enquiry_message', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="Hello Fieldbitez team, I would like to inquire about specifications and bulk ordering..."
                />
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: SEO & SOCIAL */}
        {/* ======================================================== */}
        {activeTab === 'seo' && (
          <div className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-10 shadow-subtle space-y-8">
            <div className="border-b border-cream-200 pb-4">
              <h2 className="font-serif text-xl font-bold text-forest-950">Search Engine &amp; Social Optimization</h2>
              <p className="text-xs text-forest-700">Metadata tags, OpenGraph previews, and search engine snippets.</p>
            </div>

            {/* Live Search Engine Snippet Preview */}
            <div className="p-5 rounded-2xl bg-cream-50/80 border border-cream-200 space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-forest-700 font-mono">
                Search Engine Snippet Preview
              </span>
              <div className="space-y-1 max-w-xl">
                <div className="text-xs text-forest-700 font-mono">https://fieldbitez.com</div>
                <div className="text-base text-blue-900 font-semibold hover:underline cursor-pointer">
                  {formData.seo_title || `${formData.brand_name} — Pure Botanical Powders`}
                </div>
                <div className="text-xs text-forest-800/90 leading-relaxed">
                  {formData.seo_meta_description ||
                    'Discover Fieldbitez 100% natural fruit and vegetable powders. Sustainably sourced and gently dehydrated for peak botanical potency.'}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold uppercase tracking-wider text-forest-900">
                    Homepage SEO Title
                  </label>
                  <span className="text-[11px] font-mono text-forest-600">
                    {(formData.seo_title || '').length} / 120 chars
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={120}
                  value={formData.seo_title || ''}
                  onChange={(e) => handleFieldChange('seo_title', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="Fieldbitez — Premium Pure Fruit & Vegetable Powders"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold uppercase tracking-wider text-forest-900">
                    Meta Description
                  </label>
                  <span className="text-[11px] font-mono text-forest-600">
                    {(formData.seo_meta_description || '').length} / 320 chars
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={320}
                  value={formData.seo_meta_description || ''}
                  onChange={(e) => handleFieldChange('seo_meta_description', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  placeholder="Concise overview for search engine listings..."
                />
              </div>
            </div>

            {/* Social Share Card Preview & Upload */}
            <div className="space-y-4 pt-4 border-t border-cream-200">
              <h3 className="font-serif text-lg font-bold text-forest-950">Social Sharing (OpenGraph)</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                      Social Card Title
                    </label>
                    <input
                      type="text"
                      value={formData.social_title || ''}
                      onChange={(e) => handleFieldChange('social_title', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                      placeholder="Fieldbitez — Botanical Superfood Powders"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                      Social Card Description
                    </label>
                    <textarea
                      rows={2}
                      value={formData.social_description || ''}
                      onChange={(e) => handleFieldChange('social_description', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                      placeholder="Clean, vibrant fruit and vegetable powders for wholesale..."
                    />
                  </div>

                  <div>
                    <label className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest-900 text-cream-100 text-xs font-medium hover:bg-forest-800 cursor-pointer transition-colors shadow-subtle">
                      {isUploading === 'social_share_image_url' ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Social Image</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleAssetUpload('social_share_image_url', file);
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* Social Card Visual Preview */}
                <div className="rounded-2xl border border-cream-300 bg-white overflow-hidden shadow-subtle">
                  <div className="h-36 bg-forest-900 flex items-center justify-center overflow-hidden">
                    {formData.social_share_image_url ? (
                      <img
                        src={formData.social_share_image_url}
                        alt="Social Share Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-4">
                        <Palette className="w-8 h-8 text-forest-400 mx-auto mb-1" />
                        <span className="text-xs text-cream-200">Social Share Image Placeholder</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4 space-y-1 bg-cream-50">
                    <div className="text-[10px] font-mono uppercase text-forest-600">fieldbitez.com</div>
                    <div className="text-sm font-bold text-forest-950 truncate">
                      {formData.social_title || formData.brand_name}
                    </div>
                    <div className="text-xs text-forest-800/80 line-clamp-2">
                      {formData.social_description || formData.brand_description || 'Clean, vibrant fruit and vegetable powders.'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 6: STORE STATUS & SYSTEM */}
        {/* ======================================================== */}
        {activeTab === 'system' && (
          <div className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-10 shadow-subtle space-y-8">
            <div className="border-b border-cream-200 pb-4">
              <h2 className="font-serif text-xl font-bold text-forest-950">Store Operational Status &amp; System Health</h2>
              <p className="text-xs text-forest-700">Manage store availability, maintenance announcements, and review backend health.</p>
            </div>

            {/* Store Status Selector */}
            <div className="space-y-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                Store Operational Status
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    status: 'open' as StoreStatus,
                    label: 'Store Open (Active)',
                    desc: 'Storefront is fully operational and accepting enquiries.',
                    badgeClass: 'bg-emerald-100 text-emerald-800',
                  },
                  {
                    status: 'closed' as StoreStatus,
                    label: 'Store Closed',
                    desc: 'Catalog remains viewable; orders & enquiries are paused.',
                    badgeClass: 'bg-stone-100 text-stone-800',
                  },
                  {
                    status: 'maintenance' as StoreStatus,
                    label: 'Maintenance Mode',
                    desc: 'Displays a maintenance banner across the storefront.',
                    badgeClass: 'bg-amber-100 text-amber-900',
                  },
                ].map((item) => {
                  const isSelected = (formData.store_status || 'open') === item.status;
                  return (
                    <button
                      key={item.status}
                      type="button"
                      onClick={() => handleFieldChange('store_status', item.status)}
                      className={`p-5 rounded-2xl border text-left transition-all ${
                        isSelected
                          ? 'border-forest-900 bg-forest-900 text-cream-100 shadow-sm'
                          : 'border-cream-300 bg-cream-50/50 text-forest-900 hover:bg-cream-100'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-sm">{item.label}</span>
                        {isSelected && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                      </div>
                      <p className={`text-xs ${isSelected ? 'text-cream-200/90' : 'text-forest-700'}`}>
                        {item.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Maintenance notice input */}
            {(formData.store_status === 'maintenance' || formData.store_status === 'closed') && (
              <div className="space-y-1.5 p-5 rounded-2xl bg-amber-50/70 border border-amber-200">
                <label className="block text-xs font-semibold uppercase tracking-wider text-amber-950">
                  Status Notice to Display to Visitors
                </label>
                <textarea
                  rows={2}
                  value={formData.maintenance_notice || ''}
                  onChange={(e) => handleFieldChange('maintenance_notice', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-amber-300 bg-white text-forest-950 text-sm focus:border-amber-600 focus:outline-none"
                  placeholder="Fieldbitez is currently undergoing scheduled system updates. Sample ordering will resume shortly."
                />
              </div>
            )}

            {/* Read-Only System & Backend Architecture Summary */}
            <div className="space-y-4 pt-4 border-t border-cream-200">
              <h3 className="font-serif text-lg font-bold text-forest-950 flex items-center gap-2">
                <Server className="w-5 h-5 text-forest-700" />
                <span>Backend Architecture &amp; Credentials Safety</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-1">
                  <span className="text-forest-700 uppercase tracking-wider text-[10px] font-mono">BaaS Backend Platform</span>
                  <div className="font-bold text-forest-950 text-sm">InsForge All-in-One Cloud</div>
                  <div className="text-forest-600 font-mono">Project API: https://jzb7mguq.us-east.insforge.app</div>
                </div>

                <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-1">
                  <span className="text-forest-700 uppercase tracking-wider text-[10px] font-mono">Database &amp; RLS Protection</span>
                  <div className="font-bold text-forest-950 text-sm">PostgreSQL 15 + Row Level Security</div>
                  <div className="text-emerald-700 font-semibold flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5" />
                    <span>RLS Enforced: Admin Write / Public Safe Read</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-1">
                  <span className="text-forest-700 uppercase tracking-wider text-[10px] font-mono">Configuration Key</span>
                  <div className="font-mono text-forest-950 font-bold">id = 'general'</div>
                  <div className="text-forest-600">Last Synced: {formData.updated_at ? new Date(formData.updated_at).toLocaleString() : 'Just now'}</div>
                </div>

                <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-1">
                  <span className="text-forest-700 uppercase tracking-wider text-[10px] font-mono">Environment Status</span>
                  <div className="font-bold text-forest-950 text-sm">Production Active</div>
                  <div className="text-forest-600 font-mono">Protected: Privileged keys omitted</div>
                </div>
              </div>

              {/* Zero-Secret Guarantee notice */}
              <div className="p-4 rounded-2xl bg-forest-900 text-cream-100 text-xs flex items-center gap-3">
                <Shield className="w-4 h-4 text-forest-300 shrink-0" />
                <span>
                  <strong>Security Guarantee:</strong> Privileged credentials, database service roles, and master secrets are never rendered or transmitted to browser interfaces.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Global Save Button in panel footer */}
        <div className="p-6 bg-white border border-cream-200 rounded-3xl shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-forest-700">
            {isDirty ? (
              <span className="font-semibold text-amber-800">You have unsaved changes in your store configuration.</span>
            ) : (
              <span>All settings are currently up-to-date with InsForge.</span>
            )}
          </div>
          <button
            type="submit"
            disabled={isSaving || !isDirty}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-forest-900 text-cream-100 text-xs font-semibold uppercase tracking-wider hover:bg-forest-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-subtle"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Configuration...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Settings</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Confirmation Modal for Disabling Enquiries */}
      {showEnquiryWarningModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl border border-cream-300 p-6 sm:p-8 max-w-md w-full shadow-card space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6 text-amber-700" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="font-serif text-xl font-bold text-forest-950">
                Disable Customer Enquiries?
              </h3>
              <p className="text-xs text-forest-800/80 leading-relaxed">
                Disabling enquiries will immediately reject all new submission attempts at both the frontend and PostgreSQL database level. Visitors will see a message directing them to email or phone.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowEnquiryWarningModal(false)}
                className="px-5 py-2.5 rounded-full border border-cream-300 text-forest-900 text-xs font-semibold hover:bg-cream-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDisableEnquiries}
                className="px-5 py-2.5 rounded-full bg-amber-700 text-white text-xs font-semibold hover:bg-amber-800 transition-colors"
              >
                Yes, Disable Submissions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
