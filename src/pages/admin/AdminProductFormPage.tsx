import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productsRepository } from '../../lib/productsRepository';
import { ProductCategory } from '../../types/database';
import {
  ArrowLeft,
  Upload,
  Save,
  Loader2,
  AlertCircle,
  Package,
} from 'lucide-react';

export const AdminProductFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Fruit Powder');
  const [packSize, setPackSize] = useState('100 g');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageKey, setImageKey] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const [loading, setLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-slug generator when typing name (only in creation mode or if slug not manually set)
  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEditing) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '')
      );
    }
  };

  useEffect(() => {
    if (isEditing && id) {
      (async () => {
        setLoading(true);
        const { data, error: fetchError } = await productsRepository.getAllProductsAdmin();
        if (fetchError) {
          setError(fetchError);
        } else {
          const product = data?.find((p) => p.id === id);
          if (product) {
            setName(product.name);
            setSlug(product.slug);
            setCategory(product.category);
            setPackSize(product.pack_size);
            setDescription(product.description || '');
            setImageUrl(product.image_url);
            setImageKey(product.image_key || '');
            setIsPublished(product.is_published);
          } else {
            setError('Product not found.');
          }
        }
        setLoading(false);
      })();
    }
  }, [id, isEditing]);

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image file size must be under 5 MB.');
      return;
    }

    setIsUploading(true);
    const result = await productsRepository.uploadImage(file);
    setIsUploading(false);

    if (result.error || !result.url) {
      setError(`Image upload failed: ${result.error || 'Unknown error'}`);
    } else {
      setImageUrl(result.url);
      setImageKey(result.key || '');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }

    if (!slug.trim()) {
      setError('Product slug is required.');
      return;
    }

    if (!imageUrl.trim()) {
      setError('A product image is required. Please upload or specify an image URL.');
      return;
    }

    setIsSaving(true);

    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      category,
      pack_size: packSize.trim() || '100 g',
      description: description.trim() || null,
      image_url: imageUrl.trim(),
      image_key: imageKey.trim() || null,
      is_published: isPublished,
    };

    if (isEditing && id) {
      const { error: updateError } = await productsRepository.updateProduct(id, payload);
      setIsSaving(false);
      if (updateError) {
        setError(updateError);
      } else {
        navigate('/admin/products');
      }
    } else {
      const { error: createError } = await productsRepository.createProduct(payload);
      setIsSaving(false);
      if (createError) {
        setError(createError);
      } else {
        navigate('/admin/products');
      }
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-cream-200 p-12 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-forest-700 mx-auto mb-3" />
        <p className="text-sm text-forest-800">Loading product information...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Back button and title */}
      <div className="flex items-center gap-4">
        <Link
          to="/admin/products"
          className="p-2 rounded-full border border-cream-300 text-forest-800 hover:bg-cream-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-serif text-3xl font-bold text-forest-950">
            {isEditing ? `Edit Harvest: ${name}` : 'Add New Botanical Harvest'}
          </h1>
          <p className="text-xs text-forest-800/80">
            {isEditing
              ? 'Update specifications, packaging size, and imagery.'
              : 'Add a new product record to the InsForge database.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-10 shadow-subtle space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
              Product Name <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Blue Butterfly Pea Powder"
              className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:outline-none focus:border-forest-600 focus:bg-white transition-colors"
            />
          </div>

          {/* Slug */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
              URL Slug <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g. blue-butterfly-pea-powder"
              className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm font-mono focus:outline-none focus:border-forest-600 focus:bg-white transition-colors"
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
              Category <span className="text-red-600">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:outline-none focus:border-forest-600 focus:bg-white transition-colors"
            >
              <option value="Fruit Powder">Fruit Powder</option>
              <option value="Vegetable Powder">Vegetable Powder</option>
            </select>
          </div>

          {/* Pack Size */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
              Standard Pack Size <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <Package className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-forest-500" />
              <input
                type="text"
                required
                value={packSize}
                onChange={(e) => setPackSize(e.target.value)}
                placeholder="100 g"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm font-mono focus:outline-none focus:border-forest-600 focus:bg-white transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
            Botanical Description (Factual)
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief factual description of the produce harvest and drying process..."
            className="w-full px-4 py-3 rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 text-sm focus:outline-none focus:border-forest-600 focus:bg-white transition-colors"
          />
        </div>

        {/* Product Image Section */}
        <div className="space-y-3 pt-2 border-t border-cream-100">
          <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
            Product Packaging Image <span className="text-red-600">*</span>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Preview */}
            <div className="md:col-span-4 flex items-center justify-center bg-cream-50 rounded-2xl border border-cream-200 aspect-square p-4 relative overflow-hidden">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="Product preview"
                  className="w-full h-full object-contain filter drop-shadow-md"
                />
              ) : (
                <div className="text-center text-forest-700/60 text-xs">
                  <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <span>No image selected</span>
                </div>
              )}
            </div>

            {/* Upload control */}
            <div className="md:col-span-8 space-y-4">
              <div>
                <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-forest-900 text-cream-100 text-xs font-semibold cursor-pointer hover:bg-forest-800 transition-colors shadow-subtle">
                  {isUploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  <span>{isUploading ? 'Uploading to Bucket...' : 'Upload Image to InsForge Storage'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    disabled={isUploading}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-forest-700 block">Or direct public image URL:</span>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://.../product-image.png"
                  className="w-full px-4 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50/50 text-forest-950 font-mono focus:outline-none focus:border-forest-600 focus:bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Publication Status Toggle */}
        <div className="pt-4 border-t border-cream-100 flex items-center justify-between">
          <div>
            <span className="font-semibold text-sm text-forest-950 block">
              Publish to Storefront
            </span>
            <span className="text-xs text-forest-700">
              When enabled, this product is immediately visible on the homepage and catalogue.
            </span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-cream-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-cream-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-forest-900"></div>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="pt-6 border-t border-cream-100 flex items-center justify-end gap-3">
          <Link
            to="/admin/products"
            className="px-6 py-2.5 rounded-full border border-cream-300 text-xs font-semibold text-forest-900 hover:bg-cream-100 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-8 py-2.5 rounded-full bg-forest-900 text-cream-100 text-xs font-semibold uppercase tracking-wider hover:bg-forest-800 disabled:opacity-60 transition-colors shadow-subtle"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Record...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{isEditing ? 'Update Product' : 'Create Product'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
