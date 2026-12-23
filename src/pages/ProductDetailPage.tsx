import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productsRepository } from '../lib/productsRepository';
import { Product } from '../types/product';
import { ProductCard } from '../components/ProductCard';
import {
  ArrowLeft,
  ArrowRight,
  Package,
  Check,
  HelpCircle,
  Mail,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ShieldCheck,
  Droplets,
  Award,
  ChevronDown,
} from 'lucide-react';
import { Reveal } from '../components/Reveal';

export const ProductDetailPage: React.FC = () => {

  const { slug } = useParams<{ slug: string }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [scoopGrams, setScoopGrams] = useState<number>(5);
  const [openAccordion, setOpenAccordion] = useState<number | null>(0);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      if (!slug) {
        setLoading(false);
        return;
      }

      const [productRes, allRes] = await Promise.all([
        productsRepository.getProductBySlug(slug),
        productsRepository.getPublishedProducts(),
      ]);

      if (!isMounted) return;

      setProduct(productRes.data);
      setAllProducts(allRes.data || []);
      setLoading(false);
    })();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-36 text-center">
        <Loader2 className="w-10 h-10 animate-spin text-forest-700 mx-auto mb-4" />
        <p className="font-serif text-lg text-forest-900">Retrieving harvest specifications...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-forest-100 text-forest-800 flex items-center justify-center mx-auto mb-6">
          <HelpCircle className="w-8 h-8" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-forest-950 mb-3">
          Harvest Not Found
        </h1>
        <p className="text-forest-800/80 mb-8 max-w-md mx-auto">
          The requested product does not exist or has been unpublished in our botanical repository.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest-900 text-cream-100 text-sm font-semibold hover:bg-forest-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Return to Catalogue</span>
        </Link>
      </div>
    );
  }

  const isFruit = product.category === 'Fruit Powder';
  const currentIndex = allProducts.findIndex((p) => p.slug === product.slug);
  const prevProduct =
    allProducts.length > 0 && currentIndex !== -1
      ? allProducts[(currentIndex - 1 + allProducts.length) % allProducts.length]
      : null;
  const nextProduct =
    allProducts.length > 0 && currentIndex !== -1
      ? allProducts[(currentIndex + 1) % allProducts.length]
      : null;
  const otherProducts = allProducts.filter((p) => p.slug !== product.slug).slice(0, 3);

  return (
    <div className="py-8 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Top Breadcrumb & Next/Previous Navigator */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cream-200">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-medium text-forest-800">
            <Link to="/" className="hover:text-forest-950 transition-colors">
              Home
            </Link>
            <span className="text-forest-400">/</span>
            <Link to="/products" className="hover:text-forest-950 transition-colors">
              Catalogue
            </Link>
            <span className="text-forest-400">/</span>
            <span className="text-forest-950 font-bold">{product.name}</span>
          </nav>

          {/* Quick cycle navigator */}
          {prevProduct && nextProduct && (
            <div className="flex items-center gap-3 text-xs font-semibold text-forest-900">
              <Link
                to={`/products/${prevProduct.slug}`}
                className="inline-flex items-center gap-1 hover:text-forest-700 transition-colors"
                aria-label={`Previous harvest: ${prevProduct.name}`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden md:inline">{prevProduct.name}</span>
              </Link>
              <span className="text-cream-300">|</span>
              <Link
                to={`/products/${nextProduct.slug}`}
                className="inline-flex items-center gap-1 hover:text-forest-700 transition-colors"
                aria-label={`Next harvest: ${nextProduct.name}`}
              >
                <span className="hidden md:inline">{nextProduct.name}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>

        {/* Product Details Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Prominent Product Image Showcase */}
          <div className="lg:col-span-6 sticky top-28 space-y-4">
            <div className="bg-white border border-cream-200/90 rounded-3xl p-8 sm:p-14 shadow-card relative flex items-center justify-center aspect-square overflow-hidden group">
              {/* Category Badge */}
              <span
                className={`absolute top-6 left-6 px-3.5 py-1.5 rounded-full text-xs font-medium z-10 shadow-xs ${
                  isFruit
                    ? 'bg-harvest-100 text-harvest-900 border border-harvest-300/80'
                    : 'bg-sage-100 text-forest-900 border border-sage-300/80'
                }`}
              >
                {product.category}
              </span>

              {/* Pack Size Pill */}
              <span className="absolute top-6 right-6 px-3 py-1.5 rounded-full text-xs font-mono font-bold bg-white text-forest-900 border border-cream-200 shadow-xs flex items-center gap-1.5 z-10">
                <Package className="w-3.5 h-3.5 text-forest-600" aria-hidden="true" />
                <span>{product.packSize}</span>
              </span>

              <img
                src={product.image}
                alt={`Fieldbitez ${product.name} concept package`}
                className="w-full h-full object-contain max-h-[460px] filter drop-shadow-xl transition-transform duration-700 group-hover:scale-108"
              />
            </div>

            {/* Quality Guarantee Mini Strip */}
            <div className="p-4 rounded-2xl bg-cream-100/70 border border-cream-200 flex items-center justify-around text-xs text-forest-900 font-medium">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>100% Whole Food</span>
              </span>
              <span className="text-cream-300">&bull;</span>
              <span className="flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-sky-700" />
                <span>Zero Anti-Caking</span>
              </span>
              <span className="text-cream-300">&bull;</span>
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-botanical-gold" />
                <span>Aroma-Locked</span>
              </span>
            </div>
          </div>

          {/* Right Column: Detailed Product Information */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <p className="text-sm text-forest-700 font-medium">
                Botanical harvest
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-forest-950 leading-tight">
                {product.name}
              </h1>
              <p className="text-forest-800/80 text-base sm:text-lg leading-relaxed">
                {product.description ||
                  `Finely milled botanical powder prepared from select ${
                    isFruit ? 'fruit' : 'vegetable'
                  } crops. Processed to preserve natural essence and color, sealed in our standard 100 g pack.`}
              </p>
            </div>

            {/* Sensory & Technical Profile Card */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-white border border-cream-200 text-center space-y-1 shadow-2xs">
                <span className="text-xs text-forest-600 font-medium block">Form</span>
                <span className="text-xs font-bold text-forest-950 block">Fine Powder</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-cream-200 text-center space-y-1 shadow-2xs">
                <span className="text-xs text-forest-600 font-medium block">Portion</span>
                <span className="text-xs font-bold text-forest-950 block">{product.packSize}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-cream-200 text-center space-y-1 shadow-2xs">
                <span className="text-xs text-forest-600 font-medium block">Moisture</span>
                <span className="text-xs font-bold text-forest-600 block">&lt; 4.5%</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-cream-200 text-center space-y-1 shadow-2xs">
                <span className="text-xs text-forest-600 font-medium block">Miscibility</span>
                <span className="text-xs font-bold text-forest-950 block">High Fluidity</span>
              </div>
            </div>

            {/* Interactive Scoop Dosage & Yield Estimator */}
            <div className="p-5 rounded-2xl bg-cream-100/80 border border-cream-200/90 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-forest-800 font-semibold">
                  Recommended portion &amp; yield
                </span>
                <span className="text-xs font-mono font-bold text-forest-600 bg-white px-2.5 py-0.5 rounded-full border border-cream-200">
                  {scoopGrams === 5 ? '20 Servings' : '10 Servings'} per 100g pack
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setScoopGrams(5)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    scoopGrams === 5
                      ? 'bg-white border-forest-500 shadow-xs ring-1 ring-forest-400'
                      : 'bg-white/60 border-cream-200 hover:bg-white'
                  }`}
                >
                  <div className="font-bold text-xs text-forest-950">Daily Scoop (5 g)</div>
                  <div className="text-[11px] text-forest-700/80 mt-0.5">Smoothies, lattes, yogurt bowls</div>
                </button>
                <button
                  type="button"
                  onClick={() => setScoopGrams(10)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    scoopGrams === 10
                      ? 'bg-white border-forest-500 shadow-xs ring-1 ring-forest-400'
                      : 'bg-white/60 border-cream-200 hover:bg-white'
                  }`}
                >
                  <div className="font-bold text-xs text-forest-950">Intense Portion (10 g)</div>
                  <div className="text-[11px] text-forest-700/80 mt-0.5">Pastry doughs, pasta, rich glazes</div>
                </button>
              </div>
            </div>

            {/* Factual Specification Matrix */}
            <div className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-subtle">
              <h2 className="text-sm text-forest-700 font-semibold border-b border-cream-100 pb-3">
                Product specifications
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between py-1.5 border-b border-cream-100">
                  <span className="text-forest-800/70">Category</span>
                  <span className="font-semibold text-forest-950">{product.category}</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-cream-100">
                  <span className="text-forest-800/70">Pack Size</span>
                  <span className="font-mono font-bold text-forest-950 flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-forest-600" aria-hidden="true" />
                    {product.packSize}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-cream-100">
                  <span className="text-forest-800/70">Product Form</span>
                  <span className="font-semibold text-forest-950">Fine Dehydrated Botanical Powder</span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-forest-800/70">Standard Pouch</span>
                  <span className="font-semibold text-forest-950">Hermetically Sealed Foil Barrier</span>
                </div>
              </div>
            </div>

            {/* Standard Processing Features */}
            <div className="space-y-3">
              <h3 className="text-sm text-forest-800 font-semibold">
                Quality &amp; handling highlights
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-cream-100/70 text-forest-900 border border-cream-200">
                  <Check className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Single-ingredient botanical produce</span>
                </div>
                <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-cream-100/70 text-forest-900 border border-cream-200">
                  <Check className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Standardized 100&nbsp;g portioning</span>
                </div>
                <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-cream-100/70 text-forest-900 border border-cream-200">
                  <Check className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Uniform particle micronization</span>
                </div>
                <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-cream-100/70 text-forest-900 border border-cream-200">
                  <Check className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Aroma &amp; pigment retention</span>
                </div>
              </div>
            </div>

            {/* Framer Commerce Interactive Dossier Accordions */}
            <div className="space-y-2.5 pt-2">
              {[
                {
                  title: 'Botanical Purity & Dehydration Protocol',
                  content:
                    'Our low-temperature dehydration process operates under vacuum and controlled airflow to protect sensitive bioactive polyphenols, volatile aromatics, and vibrant natural pigments without caramelized or cooked undertones. 100% whole crop, zero carriers.',
                },
                {
                  title: 'Miscibility, Texture & Particle Sizing',
                  content:
                    'Precision milled to 80-100 mesh fineness. Mixes into cold plant milks, water, smoothies, yogurts, frostings, and pasta doughs with little grit or phase separation.',
                },
                {
                  title: 'Foil Packaging, Moisture & Shelf Stability',
                  content:
                    'Packaged into hermetic tri-laminate oxygen-barrier foil pouches guaranteeing < 4.5% moisture at sealing. Unopened shelf life is 24 months stored away from direct heat and sunlight.',
                },
              ].map((acc, idx) => {
                const isOpen = openAccordion === idx;
                return (
                  <div
                    key={acc.title}
                    className="border border-cream-200 rounded-2xl overflow-hidden bg-white shadow-2xs transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? null : idx)}
                      className="w-full px-5 py-3.5 flex items-center justify-between text-left text-sm font-semibold text-forest-950 hover:bg-cream-50 transition-colors"
                    >
                      <span>{acc.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-forest-600 transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 pt-1 text-xs text-forest-800/80 leading-relaxed font-light border-t border-cream-100">
                        {acc.content}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Primary Action Button (Enquire to Order) */}
            <div className="pt-4 flex flex-col sm:flex-row gap-4">
              <Link
                to={`/contact?productId=${product.id}&product=${encodeURIComponent(product.name)}`}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-forest-900 text-cream-100 font-semibold text-sm hover:bg-forest-800 hover:shadow-card transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Enquire About {product.name}</span>
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl border border-cream-300 text-forest-900 font-semibold text-sm bg-white hover:bg-cream-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
              >
                <span>Browse All Products</span>
              </Link>
            </div>
          </div>
        </div>


        {/* Other Harvests Gallery */}
        {otherProducts.length > 0 && (
          <Reveal variant="fade">
            <div className="pt-16 border-t border-cream-200 space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-forest-700 mb-1">
                    More from the field
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest-950">
                    Explore Additional Harvests
                  </h2>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:text-forest-700 group focus:outline-none focus-visible:underline"
                >
                  <span>View Full Catalogue</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" aria-hidden="true" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {otherProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          </Reveal>
        )}

      </div>
    </div>
  );
};
