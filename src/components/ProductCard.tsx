import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types/product';
import { ArrowRight, Package, Eye } from 'lucide-react';
import { QuickViewModal } from './QuickViewModal';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const isFruit = product.category === 'Fruit Powder';

  return (
    <>
      <article className="group relative bg-white rounded-3xl overflow-hidden border border-cream-200/90 shadow-subtle hover:shadow-card hover:border-forest-400 transition-all duration-300 flex flex-col h-full hover:-translate-y-1">
        {/* Category Badge & Pack size badge bar */}
        <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-medium shadow-xs ${
              isFruit
                ? 'bg-harvest-100 text-harvest-900 border border-harvest-300/80'
                : 'bg-sage-100 text-forest-900 border border-sage-300/80'
            }`}
          >
            {product.category}
          </span>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-white/95 text-forest-900 border border-cream-200 shadow-xs flex items-center gap-1 backdrop-blur-xs">
            <Package className="w-3 h-3 text-forest-600" aria-hidden="true" />
            <span>{product.packSize}</span>
          </span>
        </div>

        {/* Image container with hover action bar */}
        <div className="relative aspect-square bg-gradient-to-b from-cream-50/90 via-cream-100/40 to-cream-50/90 p-8 overflow-hidden rounded-t-3xl">
          <Link
            to={`/products/${product.slug}`}
            className="block w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 rounded-2xl"
            aria-label={`View ${product.name} details`}
          >
            <img
              src={product.image}
              alt={`Fieldbitez ${product.name} 100g pack`}
              className="w-full h-full object-contain filter drop-shadow-md transform group-hover:scale-108 transition-transform duration-500 ease-out"
              loading="lazy"
            />
          </Link>

          {/* Framer Commerce Floating Pill Action Bar (reveals smoothly on card hover) */}
          <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 p-1 rounded-full bg-forest-950/85 backdrop-blur-md border border-white/25 shadow-elevated opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 pointer-events-auto">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickViewOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold text-white hover:bg-white/20 transition-colors"
              title={`Quick View ${product.name}`}
            >
              <Eye className="w-3.5 h-3.5 text-botanical-gold" />
              <span>Quick View</span>
            </button>
            <span className="w-px h-3 bg-white/20" />
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold text-cream-100 hover:text-white hover:bg-white/20 transition-colors whitespace-nowrap"
              title={`View ${product.name} Details`}
            >
              <span>View Product</span>
              <ArrowRight className="w-3 h-3 text-forest-300" />
            </Link>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-6 flex flex-col flex-grow justify-between bg-white border-t border-cream-100">
          <div className="space-y-1.5">
            <div className="text-[11px] text-forest-700/80 font-medium">
              Single-origin harvest
            </div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-forest-950 group-hover:text-forest-700 transition-colors">
              <Link
                to={`/products/${product.slug}`}
                className="focus:outline-none focus-visible:underline"
              >
                {product.name}
              </Link>
            </h3>
          </div>

          {/* Footer info & CTA */}
          <div className="mt-6 pt-4 border-t border-cream-100/80 flex items-center justify-between">
            <span className="text-xs text-forest-800/70 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-forest-600" />
              <span>Pure Powder</span>
            </span>
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900 group-hover:text-forest-600 transition-colors focus:outline-none focus-visible:underline"
              aria-label={`Explore ${product.name}`}
            >
              <span>Details</span>
              <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1.5 transition-transform duration-200" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>

      {/* Quick View Modal */}
      {quickViewOpen && (
        <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />
      )}
    </>
  );
};

