import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Product } from '../types/product';
import { X, ArrowRight, ShieldCheck, Mail, Package, Droplets, CheckCircle2 } from 'lucide-react';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const isFruit = product.category === 'Fruit Powder';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8 animate-fade-in"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-forest-950/75 backdrop-blur-md transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div
        className="relative w-full max-w-3xl bg-white rounded-3xl sm:rounded-[32px] border border-cream-200/90 shadow-elevated overflow-hidden z-10 flex flex-col md:flex-row max-h-[90vh] md:max-h-[85vh] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product quick view"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-forest-800 hover:text-forest-950 border border-cream-200/90 flex items-center justify-center shadow-xs backdrop-blur-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Column: Product Visual Showcase */}
        <div className="md:w-1/2 bg-gradient-to-br from-cream-50 via-cream-100/50 to-cream-50 p-8 sm:p-10 flex flex-col items-center justify-center relative border-b md:border-b-0 md:border-r border-cream-200/80">
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-[10px] font-medium ${
                isFruit
                  ? 'bg-harvest-100 text-harvest-900 border border-harvest-300/80'
                  : 'bg-sage-100 text-forest-900 border border-sage-300/80'
              }`}
            >
              {product.category}
            </span>
          </div>

          <div className="relative w-48 h-48 sm:w-60 sm:h-60 flex items-center justify-center py-4">
            <img
              src={product.image}
              alt={`Fieldbitez ${product.name} 100g pack`}
              className="w-full h-full object-contain filter drop-shadow-xl transform hover:scale-108 transition-transform duration-500"
            />
          </div>

          <div className="flex items-center gap-2 text-[11px] text-forest-700 bg-white/90 px-3 py-1 rounded-full border border-cream-200 shadow-2xs">
            <Package className="w-3.5 h-3.5 text-forest-600" />
            <span>Standard pack: {product.packSize}</span>
          </div>
        </div>

        {/* Right Column: Harvest Specifications & Quick Actions */}
        <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto space-y-6">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-sm text-forest-600 font-medium">
                Quick view
              </p>
              <h3
                id="quick-view-title"
                className="font-serif text-2xl sm:text-3xl font-bold text-forest-950 leading-tight"
              >
                {product.name}
              </h3>
              <p className="text-xs sm:text-sm text-forest-800/80 leading-relaxed font-light">
                {product.description ||
                  `Pure single-origin ${product.name.toLowerCase()} dehydrated at low temperatures to lock in authentic cellular polyphenols, natural pigment, and vibrant botanical aroma.`}
              </p>
            </div>

            {/* Technical Botanical Specifications Grid */}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <div className="p-3 rounded-xl bg-cream-50 border border-cream-200/80 space-y-0.5">
                <span className="text-xs text-forest-600 font-medium block">
                  Moisture content
                </span>
                <span className="text-xs font-bold text-forest-950 flex items-center gap-1">
                  <Droplets className="w-3 h-3 text-sky-600" />
                  &lt; 4.5% Guaranteed
                </span>
              </div>
              <div className="p-3 rounded-xl bg-cream-50 border border-cream-200/80 space-y-0.5">
                <span className="text-xs text-forest-600 font-medium block">
                  Particle mesh
                </span>
                <span className="text-xs font-bold text-forest-950 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  80 &ndash; 100 Mesh
                </span>
              </div>
              <div className="p-3 rounded-xl bg-cream-50 border border-cream-200/80 space-y-0.5">
                <span className="text-xs text-forest-600 font-medium block">
                  Additive profile
                </span>
                <span className="text-xs font-bold text-forest-950 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-botanical-gold" />
                  0% Synthetic Fillers
                </span>
              </div>
              <div className="p-3 rounded-xl bg-cream-50 border border-cream-200/80 space-y-0.5">
                <span className="text-xs text-forest-600 font-medium block">
                  Packaging barrier
                </span>
                <span className="text-xs font-bold text-forest-950 truncate block">
                  Oxygen-Foil Sealed
                </span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-4 border-t border-cream-200 space-y-2.5">
            <Link
              to={`/contact?productId=${product.id}&product=${encodeURIComponent(product.name)}`}
              onClick={onClose}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-forest-900 text-cream-100 text-sm font-semibold hover:bg-forest-800 shadow-card transition-all"
            >
              <Mail className="w-4 h-4 text-forest-200" />
              <span>Enquire for samples &amp; ordering</span>
            </Link>

            <Link
              to={`/products/${product.slug}`}
              onClick={onClose}
              className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-forest-900 text-sm font-semibold transition-colors"
            >
              <span>View Product Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
