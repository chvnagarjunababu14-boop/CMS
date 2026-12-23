import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productsRepository } from '../lib/productsRepository';
import { Product } from '../types/product';
import { ProductCard } from '../components/ProductCard';
import {
  Filter,
  Search,
  X,
  Loader2,
  AlertCircle,
  LayoutGrid,
  Columns2,
  Grid2X2,
} from 'lucide-react';
import { useSiteSettings } from '../context/SettingsContext';
import { Reveal } from '../components/Reveal';

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentCategory = searchParams.get('category') || 'All';
  const [searchTerm, setSearchTerm] = useState('');
  const { settings } = useSiteSettings();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [customDensity, setCustomDensity] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      setError(null);
      const result = await productsRepository.getPublishedProducts();
      if (!isMounted) return;

      if (result.error) {
        setError(result.error);
      } else {
        setProducts(result.data || []);
      }
      setLoading(false);
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    return [
      { label: 'All', value: 'All', count: products.length },
      {
        label: 'Fruit Powders',
        value: 'Fruit Powder',
        count: products.filter((p) => p.category === 'Fruit Powder').length,
      },
      {
        label: 'Vegetable Powders',
        value: 'Vegetable Powder',
        count: products.filter((p) => p.category === 'Vegetable Powder').length,
      },
    ];
  }, [products]);

  // Apply sorting based on settings.catalogue_order
  const sortedProducts = useMemo(() => {
    const list = [...products];
    const order = settings.catalogue_order || 'name_asc';

    switch (order) {
      case 'name_desc':
        return list.sort((a, b) => b.name.localeCompare(a.name));
      case 'created_desc':
        return list.reverse();
      case 'category':
        return list.sort((a, b) => {
          if (a.category !== b.category) {
            return a.category.localeCompare(b.category);
          }
          return a.name.localeCompare(b.name);
        });
      case 'name_asc':
      default:
        return list.sort((a, b) => a.name.localeCompare(b.name));
    }
  }, [products, settings.catalogue_order]);

  const filteredProducts = useMemo(() => {
    return sortedProducts.filter((product) => {
      const matchesCategory =
        currentCategory === 'All' || product.category === currentCategory;
      const matchesSearch =
        !searchTerm.trim() ||
        product.name.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase().trim());
      return matchesCategory && matchesSearch;
    });
  }, [sortedProducts, currentCategory, searchTerm]);

  const handleSelectCategory = (cat: string) => {
    if (cat === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: cat });
    }
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    searchParams.delete('category');
    setSearchParams(searchParams);
  };

  // Determine grid density (default from settings, overridable by user)
  const currentDensity = customDensity || settings.products_per_row || 3;
  const gridClass = useMemo(() => {
    if (currentDensity === 2) return 'grid grid-cols-1 sm:grid-cols-2 gap-8';
    if (currentDensity === 4) return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6';
    return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8';
  }, [currentDensity]);

  const popularTags = ['Mango', 'Beetroot', 'Banana', 'Spinach', 'Strawberry', 'Carrot'];

  return (
    <div className="py-12 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Page Header */}
        <Reveal variant="fade">
          <div className="max-w-3xl space-y-4">
            <p className="text-sm text-forest-700 font-medium">
              {settings.brand_name} catalogue
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-forest-950 leading-tight">
              Pure Fruit &amp; Vegetable Powders
            </h1>
            <p className="text-forest-800/80 text-base sm:text-lg leading-relaxed">
              Our current catalogue features pure botanical powders retrieved directly from our InsForge repository. Every variety is harvested, dried, and hermetically sealed into standard {settings.standard_pack_size} portions.
            </p>
          </div>
        </Reveal>

        {/* Filter and Search Controls Bar */}
        <div className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-8 shadow-subtle space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Category tabs (Shown conditionally based on show_category_filters) */}
            {settings.show_category_filters !== false ? (
              <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0">
                <span className="text-sm font-medium text-forest-700 flex items-center gap-1.5 mr-2 shrink-0">
                  <Filter className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Filter:</span>
                </span>
                {categories.map((cat) => {
                  const isActive = currentCategory === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => handleSelectCategory(cat.value)}
                      className={`px-4 py-2.5 rounded-full text-xs font-semibold tracking-wide transition-all whitespace-nowrap flex items-center gap-2 ${
                        isActive
                          ? 'bg-forest-900 text-cream-100 shadow-sm scale-102'
                          : 'bg-cream-50 text-forest-900 hover:bg-cream-100 border border-cream-200'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                          isActive ? 'bg-forest-800 text-forest-200' : 'bg-cream-200/80 text-forest-800'
                        }`}
                      >
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs text-forest-700 font-medium">
                Full Collection &bull; {products.length} Botanical Harvests
              </div>
            )}

            {/* Quick search input & Density controls */}
            <div className="flex items-center gap-3 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-80">
                <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-forest-500" aria-hidden="true" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search harvests (e.g. Mango, Beetroot)..."
                  className="w-full pl-11 pr-10 py-2.5 text-xs rounded-full border border-cream-300 bg-cream-50/60 text-forest-950 focus:outline-none focus:border-forest-600 focus:bg-white transition-all shadow-2xs"
                  aria-label="Search powders by name or category"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-forest-500 hover:text-forest-900"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Grid density switcher */}
              <div className="hidden sm:flex items-center p-1 rounded-full bg-cream-100 border border-cream-200">
                <button
                  type="button"
                  onClick={() => setCustomDensity(2)}
                  className={`p-1.5 rounded-full transition-colors ${currentDensity === 2 ? 'bg-white text-forest-900 shadow-xs' : 'text-forest-600 hover:text-forest-900'}`}
                  title="2 Columns (Large)"
                >
                  <Columns2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCustomDensity(3)}
                  className={`p-1.5 rounded-full transition-colors ${currentDensity === 3 ? 'bg-white text-forest-900 shadow-xs' : 'text-forest-600 hover:text-forest-900'}`}
                  title="3 Columns (Standard)"
                >
                  <Grid2X2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCustomDensity(4)}
                  className={`p-1.5 rounded-full transition-colors ${currentDensity === 4 ? 'bg-white text-forest-900 shadow-xs' : 'text-forest-600 hover:text-forest-900'}`}
                  title="4 Columns (Compact)"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Filter Tag Suggestions */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-cream-100 text-xs">
            <span className="text-forest-600 text-[11px] font-medium mr-1">Suggested:</span>
            {popularTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSearchTerm(tag)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  searchTerm.toLowerCase() === tag.toLowerCase()
                    ? 'bg-forest-900 text-cream-100 font-bold'
                    : 'bg-cream-100 text-forest-800 hover:bg-cream-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Results count & active search tags */}
          <div className="flex items-center justify-between text-xs text-forest-700/80 font-mono pt-3 border-t border-cream-100">
            <div>
              Showing <span className="font-bold text-forest-950">{filteredProducts.length}</span> of{' '}
              <span className="font-bold text-forest-950">{products.length}</span> Harvests
            </div>
            {((settings.show_category_filters !== false && currentCategory !== 'All') || searchTerm) && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-forest-900 hover:text-forest-600 underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* Loading / Error / Grid */}
        {loading ? (
          <div className="py-24 text-center">
            <Loader2 className="w-10 h-10 animate-spin text-forest-700 mx-auto mb-3" />
            <p className="text-sm text-forest-800 font-medium">
              Loading harvests from InsForge database...
            </p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center text-red-800 space-y-3">
            <AlertCircle className="w-6 h-6 mx-auto text-red-600" />
            <p className="font-medium text-sm">Failed to load product catalogue: {error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2 rounded-full bg-red-700 text-white text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className={gridClass}>
            {filteredProducts.map((product, idx) => (
              <Reveal key={product.id} delay={((idx % currentDensity) + 1) * 80} variant="fade">
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        ) : (

          <div className="bg-white rounded-3xl p-12 text-center border border-cream-200 space-y-4 shadow-subtle">
            <p className="text-forest-800 text-base font-serif">
              No botanical harvests matched your filter or search query.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-6 py-2.5 rounded-xl bg-forest-900 text-cream-100 text-sm font-semibold hover:bg-forest-800 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
