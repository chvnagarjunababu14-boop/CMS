import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { enquiriesRepository } from '../lib/enquiriesRepository';
import { productsRepository } from '../lib/productsRepository';
import { Product } from '../types/product';
import { useSiteSettings } from '../context/SettingsContext';
import {
  Mail,
  CheckCircle2,
  AlertCircle,
  Info,
  Send,
  Loader2,
  Package,
  Sprout,
  X,
  ExternalLink,
  Phone,
  MessageSquare,
  Ban,
} from 'lucide-react';
import { Reveal } from '../components/Reveal';

interface FormData {
  fullName: string;
  email: string;
  productId: string;
  productInterest: string;
  enquiryType: string;
  message: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  message?: string;
}

export const ContactPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialProductId = searchParams.get('productId') || '';
  const initialProductParam = searchParams.get('product') || '';
  const { settings } = useSiteSettings();

  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    productId: initialProductId,
    productInterest: initialProductParam,
    enquiryType: 'Sample Request',
    message: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<FormData | null>(null);
  const [submittedProduct, setSubmittedProduct] = useState<Product | null>(null);

  // Load published products for selection
  useEffect(() => {
    (async () => {
      const { data } = await productsRepository.getPublishedProducts();
      if (data) {
        setAvailableProducts(data);
      }
    })();
  }, []);

  // Synchronize URL parameters with form selection
  useEffect(() => {
    const urlProductId = searchParams.get('productId');
    const urlProductName = searchParams.get('product');

    if (availableProducts.length > 0) {
      if (urlProductId) {
        const found = availableProducts.find((p) => p.id === urlProductId);
        if (found) {
          setFormData((prev) => ({
            ...prev,
            productId: found.id,
            productInterest: found.name,
          }));
          return;
        }
      }
      if (urlProductName) {
        const found = availableProducts.find(
          (p) => p.name.toLowerCase() === urlProductName.toLowerCase()
        );
        if (found) {
          setFormData((prev) => ({
            ...prev,
            productId: found.id,
            productInterest: found.name,
          }));
          return;
        }
      }
    } else if (urlProductName || urlProductId) {
      setFormData((prev) => ({
        ...prev,
        productId: urlProductId || prev.productId,
        productInterest: urlProductName || prev.productInterest,
      }));
    }
  }, [searchParams, availableProducts]);

  const selectedProduct = availableProducts.find(
    (p) => p.id === formData.productId || (formData.productInterest && p.name === formData.productInterest)
  );

  const handleProductSelect = (selectedId: string) => {
    if (!selectedId) {
      // General Enquiry
      setFormData((prev) => ({ ...prev, productId: '', productInterest: '' }));
      setSearchParams({});
    } else {
      const matched = availableProducts.find((p) => p.id === selectedId);
      if (matched) {
        setFormData((prev) => ({
          ...prev,
          productId: matched.id,
          productInterest: matched.name,
        }));
        setSearchParams({ productId: matched.id, product: matched.name });
      }
    }
  };

  const handleClearProduct = () => {
    setFormData((prev) => ({ ...prev, productId: '', productInterest: '' }));
    setSearchParams({});
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Please enter your full name.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Please provide details about your enquiry.';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Enquiry message must be at least 10 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (settings.enquiries_enabled === false) {
      setServerError('Enquiry submissions are currently disabled by store administration.');
      return;
    }

    if (validate()) {
      setIsSubmitting(true);
      const result = await enquiriesRepository.submitEnquiry({
        fullName: formData.fullName,
        email: formData.email,
        productId: formData.productId || null,
        productInterest: selectedProduct?.name || formData.productInterest || undefined,
        enquiryType: formData.enquiryType,
        message: formData.message,
      });
      setIsSubmitting(false);

      if (result.error) {
        setServerError(result.error);
      } else {
        setSubmittedData({ ...formData });
        setSubmittedProduct(selectedProduct || null);
      }
    }
  };

  const handleReset = () => {
    setSubmittedData(null);
    setSubmittedProduct(null);
    setFormData({
      fullName: '',
      email: '',
      productId: '',
      productInterest: '',
      enquiryType: 'Sample Request',
      message: settings.default_enquiry_message || '',
    });
    setErrors({});
    setServerError(null);
    setSearchParams({});
  };

  const enabledMethods = settings.contact_methods || ['email', 'phone', 'whatsapp'];

  return (
    <div className="py-12 sm:py-24 relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 relative">
        {/* Header */}
        <Reveal variant="fade">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <p className="text-sm text-forest-700 font-medium">
              Wholesale, samples &amp; enquiries
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-forest-950 tracking-tight">
              Contact &amp; Enquiry
            </h1>
            <p className="text-forest-800/80 text-base sm:text-lg leading-relaxed font-light">
              Interested in our botanical powders? Reach out for sampling, pack specifications, or bulk orders.
            </p>
          </div>
        </Reveal>

        {/* Enabled Contact Channels Bar */}
        <Reveal variant="scale" delay={100}>
          <div className="glass-panel rounded-3xl p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-3 gap-5 shadow-card">
            {enabledMethods.includes('email') && settings.contact_email && (
              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/60 border border-cream-200/80 hover:bg-white hover:shadow-subtle transition-all duration-300">
              <div className="w-10 h-10 rounded-xl bg-forest-900 text-cream-100 flex items-center justify-center shrink-0 shadow-xs">
                <Mail className="w-5 h-5 text-forest-200" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-forest-700 font-medium">Email</div>
                <a href={`mailto:${settings.contact_email}`} className="font-semibold text-forest-950 text-xs sm:text-sm hover:text-forest-700 truncate block">
                  {settings.contact_email}
                </a>
              </div>
            </div>
          )}

          {enabledMethods.includes('phone') && settings.contact_phone && (
            <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/60 border border-cream-200/80 hover:bg-white hover:shadow-subtle transition-all duration-300">
              <div className="w-10 h-10 rounded-xl bg-forest-900 text-cream-100 flex items-center justify-center shrink-0 shadow-xs">
                <Phone className="w-5 h-5 text-forest-200" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-forest-700 font-medium">Phone</div>
                <a href={`tel:${settings.contact_phone}`} className="font-semibold text-forest-950 text-xs sm:text-sm hover:text-forest-700 truncate block">
                  {settings.contact_phone}
                </a>
              </div>
            </div>
          )}

          {enabledMethods.includes('whatsapp') && settings.contact_whatsapp && (
            <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/60 border border-emerald-200/80 hover:bg-white hover:shadow-subtle transition-all duration-300">
              <div className="w-10 h-10 rounded-xl bg-emerald-700 text-cream-100 flex items-center justify-center shrink-0 shadow-xs">
                <MessageSquare className="w-5 h-5 text-cream-100" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-emerald-800 font-medium">WhatsApp</div>
                <a
                  href={`https://wa.me/${settings.contact_whatsapp.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-900 text-xs sm:text-sm hover:underline truncate block"
                >
                  {settings.contact_whatsapp}
                </a>
              </div>
            </div>
          )}
        </div>
      </Reveal>

        {/* Disabled Enquiries Banner (If Enquiries Disabled) */}

        {settings.enquiries_enabled === false && (
          <div
            role="alert"
            className="bg-amber-100 border border-amber-300 rounded-2xl p-6 flex items-start gap-4 text-amber-950"
          >
            <Ban className="w-6 h-6 text-amber-800 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-serif font-bold text-lg text-amber-950">
                Enquiry Submissions Temporarily Paused
              </h3>
              <p className="text-sm text-amber-900/90 leading-relaxed">
                Direct online enquiry submissions are temporarily closed for administrative processing or inventory audits. Please reach out via our direct email or telephone channels above.
              </p>
            </div>
          </div>
        )}

        {/* Database Storage Notice Banner */}
        <div
          role="note"
          aria-label="Enquiry Delivery Notice"
          className="bg-amber-50 border border-amber-200/90 rounded-2xl p-5 flex items-start gap-3.5 text-amber-900 text-sm"
        >
          <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-amber-950">
              Direct Database Enquiry Submission
            </p>
            <p className="text-xs text-amber-900/80 leading-relaxed">
              Enquiries submitted through this form are stored securely in our InsForge PostgreSQL database for administrative review. Automated email delivery is not configured in this phase unless a verified external email integration exists.
            </p>
          </div>
        </div>

        {/* Form or Submission Confirmation */}
        <div className="bg-white/95 backdrop-blur-md border border-cream-200 rounded-3xl p-8 sm:p-12 shadow-elevated transition-all">
          {submittedData ? (
            <div className="space-y-6 text-center py-6" role="status" aria-live="polite">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest-950">
                  Enquiry Received
                </h2>
                <p className="text-forest-800/80 text-sm max-w-md mx-auto">
                  {settings.enquiry_confirmation_message ||
                    `Thank you, ${submittedData.fullName}. Your enquiry details have been recorded in the database for review.`}
                </p>
              </div>

              {/* Review submitted data */}
              <div className="max-w-md mx-auto bg-cream-50 rounded-2xl p-6 text-left space-y-4 text-xs sm:text-sm border border-cream-200">
                {/* Associated Product or General Indicator */}
                <div className="border-b border-cream-200 pb-3">
                  <span className="text-forest-700 block text-xs mb-2 font-medium">
                    Enquiry subject
                  </span>
                  {submittedProduct ? (
                    <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-cream-200">
                      <img
                        src={submittedProduct.image}
                        alt={submittedProduct.name}
                        className="w-12 h-12 rounded-lg object-contain bg-cream-50 border border-cream-200 p-1 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-forest-950 text-sm">
                          {submittedProduct.name}
                        </div>
                        <div className="text-xs text-forest-700 flex items-center gap-1.5 mt-0.5">
                          <span className="px-1.5 py-0.5 rounded bg-cream-100 font-medium">
                            {submittedProduct.category}
                          </span>
                          <span>&bull;</span>
                          <span className="font-mono">{submittedProduct.packSize}</span>
                        </div>
                      </div>
                    </div>
                  ) : submittedData.productInterest ? (
                    <div className="font-semibold text-forest-950 bg-white p-2.5 rounded-xl border border-cream-200">
                      {submittedData.productInterest}
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest-100 text-forest-900 text-xs font-semibold">
                      <Sprout className="w-3.5 h-3.5 text-forest-700" />
                      <span>General Botanical Enquiry (No specific product)</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between border-b border-cream-200 pb-2">
                  <span className="text-forest-700">Email:</span>
                  <span className="font-semibold text-forest-950">{submittedData.email}</span>
                </div>
                <div className="flex justify-between border-b border-cream-200 pb-2">
                  <span className="text-forest-700">Enquiry Type:</span>
                  <span className="font-semibold text-forest-950">{submittedData.enquiryType}</span>
                </div>
                <div>
                  <span className="text-forest-700 block mb-1">Message Preview:</span>
                  <p className="text-forest-900 bg-white p-3 rounded-lg border border-cream-200 text-xs leading-relaxed">
                    {submittedData.message}
                  </p>
                </div>
              </div>

              <div className="pt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-2.5 rounded-xl bg-forest-900 text-cream-100 text-sm font-semibold hover:bg-forest-800 transition-colors"
                >
                  Send Another Enquiry
                </button>
                <Link
                  to="/products"
                  className="px-6 py-2.5 rounded-xl border border-cream-300 text-forest-900 text-sm font-semibold hover:bg-cream-100 transition-colors"
                >
                  Return to Catalogue
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {serverError && (
                <div
                  role="alert"
                  className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-3"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* Product Association Card / Selector */}
              <div className="bg-cream-50/80 rounded-2xl p-4 sm:p-5 border border-cream-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label htmlFor="productSelect" className="block text-sm font-semibold text-forest-900">
                    Enquiry focus &amp; product
                  </label>
                  {selectedProduct ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-900 border border-emerald-200 self-start sm:self-auto">
                      <Package className="w-3 h-3" />
                      <span>Product-Specific Enquiry</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cream-200/80 text-forest-800 border border-cream-300 self-start sm:self-auto">
                      <Sprout className="w-3 h-3 text-forest-700" />
                      <span>General Enquiry</span>
                    </span>
                  )}
                </div>

                {/* Visual Showcase if a Product is Selected */}
                {selectedProduct ? (
                  <div className="flex items-center justify-between gap-4 bg-white p-3.5 rounded-xl border border-cream-200 shadow-xs">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={selectedProduct.image}
                        alt={selectedProduct.name}
                        className="w-14 h-14 rounded-lg object-contain bg-cream-50 border border-cream-200 p-1 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="font-serif font-bold text-forest-950 text-base truncate">
                            {selectedProduct.name}
                          </h2>
                          <Link
                            to={`/products/${selectedProduct.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-forest-600 hover:text-forest-900 shrink-0"
                            title="View product details in new tab"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                        <div className="text-xs text-forest-700 flex items-center gap-2 mt-0.5">
                          <span className="px-2 py-0.5 rounded bg-cream-100 font-medium">
                            {selectedProduct.category}
                          </span>
                          <span>&bull;</span>
                          <span className="font-mono">{selectedProduct.packSize}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleClearProduct}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-forest-700 hover:text-red-700 hover:bg-red-50 border border-cream-200 transition-colors shrink-0"
                      title="Clear product selection to make a general enquiry"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Make General Enquiry</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-3 bg-white/70 rounded-xl border border-cream-200 text-xs text-forest-800/80">
                    You are submitting a general enquiry. If your question is regarding a specific botanical powder, you may select it from the catalogue below.
                  </div>
                )}

                {/* Dropdown to change or choose product */}
                <div className="pt-1">
                  <select
                    id="productSelect"
                    aria-label="Select associated product or general enquiry"
                    value={formData.productId || ''}
                    onChange={(e) => handleProductSelect(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-forest-950 text-xs font-medium transition-colors focus:border-forest-600 focus:outline-none"
                  >
                    <option value="">&bull; General Botanical Enquiry (No specific product)</option>
                    {availableProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.category} &bull; {p.packSize})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Full Name */}
                <div className="space-y-2">
                  <label htmlFor="fullName" className="block text-sm font-semibold text-forest-900">
                    Full Name <span className="text-red-600" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    disabled={settings.enquiries_enabled === false}
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border bg-cream-50/50 text-forest-950 text-sm transition-colors focus:bg-white focus:outline-none disabled:bg-cream-100 disabled:cursor-not-allowed ${
                      errors.fullName
                        ? 'border-red-400 focus:border-red-600'
                        : 'border-cream-300 focus:border-forest-600'
                    }`}
                    placeholder="e.g. Jane Doe"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                  />
                  {errors.fullName && (
                    <p id="fullName-error" className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                {/* Email Address */}
                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm font-semibold text-forest-900">
                    Email Address <span className="text-red-600" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    disabled={settings.enquiries_enabled === false}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border bg-cream-50/50 text-forest-950 text-sm transition-colors focus:bg-white focus:outline-none disabled:bg-cream-100 disabled:cursor-not-allowed ${
                      errors.email
                        ? 'border-red-400 focus:border-red-600'
                        : 'border-cream-300 focus:border-forest-600'
                    }`}
                    placeholder="e.g. jane@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                  />
                  {errors.email && (
                    <p id="email-error" className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Enquiry Type */}
              <div className="space-y-2">
                <label htmlFor="enquiryType" className="block text-sm font-semibold text-forest-900">
                  Enquiry Type
                </label>
                <select
                  id="enquiryType"
                  name="enquiryType"
                  disabled={settings.enquiries_enabled === false}
                  value={formData.enquiryType}
                  onChange={(e) => setFormData({ ...formData, enquiryType: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm transition-colors focus:bg-white focus:border-forest-600 focus:outline-none disabled:bg-cream-100 disabled:cursor-not-allowed"
                >
                  <option value="Sample Request">Sample Request</option>
                  <option value="Wholesale & Bulk">Wholesale &amp; Bulk Order</option>
                  <option value="Packaging & Specs">Packaging &amp; Specifications</option>
                  <option value="General Question">General Botanical Question</option>
                </select>
              </div>

              {/* Message */}
              <div className="space-y-2">
                <label htmlFor="message" className="block text-sm font-semibold text-forest-900">
                  Enquiry Details <span className="text-red-600" aria-hidden="true">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  required
                  disabled={settings.enquiries_enabled === false}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className={`w-full px-4 py-3 rounded-xl border bg-cream-50/50 text-forest-950 text-sm transition-colors focus:bg-white focus:outline-none disabled:bg-cream-100 disabled:cursor-not-allowed ${
                    errors.message
                      ? 'border-red-400 focus:border-red-600'
                      : 'border-cream-300 focus:border-forest-600'
                  }`}
                  placeholder={
                    selectedProduct
                      ? `Tell us about your requirements for ${selectedProduct.name} (sample quantities, application, delivery timeframe)...`
                      : "Tell us what you'd like to learn about our botanical harvests or sample requests..."
                  }
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'message-error' : undefined}
                />
                {errors.message && (
                  <p id="message-error" className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.message}</span>
                  </p>
                )}
              </div>

              {/* Submit button */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={isSubmitting || settings.enquiries_enabled === false}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-9 py-3.5 rounded-xl bg-forest-900 text-cream-100 font-semibold text-sm hover:bg-forest-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-subtle hover:shadow-card"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Enquiry...</span>
                    </>
                  ) : settings.enquiries_enabled === false ? (
                    <>
                      <Ban className="w-4 h-4" />
                      <span>Submissions Paused</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Enquiry</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
                <div className="text-[11px] text-forest-700 flex items-center gap-1.5 self-center sm:self-auto">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Typical reply within one business day</span>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
